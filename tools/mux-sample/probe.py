"""Loopback-only Mux development experiment. No accounts or client footage."""
import base64
import os
import time
from pathlib import Path
from threading import Lock

import httpx
import jwt
from cryptography.hazmat.primitives.serialization import load_pem_private_key
from fastapi import FastAPI, HTTPException, Path as Param, Request
from fastapi.responses import HTMLResponse

ORIGIN = "http://127.0.0.1:8765"
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
attempts: dict[int, str] = {}
lock = Lock()


@app.middleware("http")
async def local_only(request: Request, call_next):
    if request.headers.get("host") != "127.0.0.1:8765" or (
        request.method != "GET" and request.headers.get("origin") != ORIGIN
    ):
        return HTMLResponse("Local experiment only", status_code=403)
    response = await call_next(request)
    response.headers.update({"Cache-Control": "no-store", "Referrer-Policy": "no-referrer",
                             "X-Frame-Options": "DENY"})
    return response


def signing_key():
    try:
        raw = base64.b64decode(os.environ["MUX_SIGNING_KEY_BASE64"])
        return load_pem_private_key(raw, password=None)
    except (KeyError, ValueError, TypeError):
        raise HTTPException(503, "Check development signing credentials.") from None


def mux(method, path, payload=None):
    try:
        auth = (os.environ["MUX_TOKEN_ID"], os.environ["MUX_TOKEN_SECRET"])
        response = httpx.request(method, "https://api.mux.com/video/v1/" + path,
                                 auth=auth, json=payload, timeout=15)
        response.raise_for_status()
        return response.json()["data"]
    except (KeyError, ValueError, httpx.HTTPError):
        raise HTTPException(502, "Check the Mux development environment and account limits.") from None


@app.get("/")
def index():
    return HTMLResponse(Path(__file__).with_name("sample.html").read_text())


@app.post("/samples/{slot}")
def create(slot: int = Param(ge=1, le=3)):
    if not os.getenv("MUX_SIGNING_KEY_ID"):
        raise HTTPException(503, "Missing development signing key ID.")
    signing_key()
    with lock:
        if slot in attempts:
            raise HTTPException(409, "Slot already requested. Use Check status.")
        settings = {"playback_policies": ["signed"], "video_quality": "basic"}
        if slot == 1:
            settings["master_access"] = "temporary"
        upload = mux("POST", "uploads", {"cors_origin": ORIGIN, "new_asset_settings": settings})
        attempts[slot] = upload["id"]
        return {"url": upload["url"]}


@app.post("/samples/{slot}/status")
def status(slot: int = Param(ge=1, le=3)):
    if slot not in attempts:
        raise HTTPException(404, "No upload requested in this run.")
    upload = mux("GET", "uploads/" + attempts[slot])
    if not upload.get("asset_id"):
        return {"state": upload["status"]}
    asset = mux("GET", "assets/" + upload["asset_id"])
    if asset["status"] != "ready":
        return {"state": asset["status"]}
    ids = asset.get("playback_ids", [])
    if len(ids) != 1 or ids[0]["policy"] != "signed":
        raise HTTPException(409, "Expected one signed-only playback ID.")
    playback = ids[0]["id"]
    kid = os.environ["MUX_SIGNING_KEY_ID"]
    token = jwt.encode({"sub": playback, "aud": "v", "exp": int(time.time()) + 300,
                        "kid": kid}, signing_key(), algorithm="RS256", headers={"kid": kid})
    result = {"state": "ready", "src": f"https://stream.mux.com/{playback}.m3u8?token={token}"}
    master = asset.get("master") or {}
    if slot == 1 and master.get("status") == "ready":
        result["export"] = master["url"]
    return result
