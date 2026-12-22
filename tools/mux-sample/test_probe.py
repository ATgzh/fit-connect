import unittest
from unittest.mock import patch

import jwt
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient

import probe


class ProbeTests(unittest.TestCase):
    def setUp(self):
        probe.attempts.clear()
        self.http = TestClient(probe.app, base_url=probe.ORIGIN,
                               headers={"Origin": probe.ORIGIN})

    def test_reject_foreign_origin(self):
        response = self.http.post("/samples/1", headers={"Origin": "https://example.com"})
        self.assertEqual(response.status_code, 403)

    @patch.dict("os.environ", {"MUX_SIGNING_KEY_ID": "dev"})
    @patch("probe.signing_key")
    @patch("probe.mux")
    def test_direct_signed_sample(self, mux, key):
        key.return_value = rsa.generate_private_key(public_exponent=65537, key_size=2048)
        mux.return_value = {"id": "upload", "url": "https://example.com/upload"}
        response = self.http.post("/samples/1")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["cache-control"], "no-store")
        settings = mux.call_args.args[2]["new_asset_settings"]
        self.assertEqual(settings["playback_policies"], ["signed"])
        self.assertEqual(settings["master_access"], "temporary")
        self.assertEqual(self.http.post("/samples/1").status_code, 409)
        self.assertEqual(mux.call_count, 1)

        asset = {"status": "ready", "playback_ids": [{"id": "clip", "policy": "signed"}],
                 "master": {"status": "ready", "url": "https://example.com/export"}}
        mux.side_effect = [{"asset_id": "a"}, {"status": "preparing"},
                           {"asset_id": "a"}, asset]
        self.assertEqual(self.http.post("/samples/1/status").json(), {"state": "preparing"})
        result = self.http.post("/samples/1/status").json()
        self.assertEqual(result["export"], asset["master"]["url"])
        claims = jwt.decode(result["src"].split("?token=")[1], key.return_value.public_key(),
                            algorithms=["RS256"], audience="v")
        self.assertEqual(claims["sub"], "clip")
        self.assertEqual(claims["kid"], "dev")
        asset["playback_ids"][0]["policy"] = "public"
        mux.side_effect = [{"asset_id": "a"}, asset]
        self.assertEqual(self.http.post("/samples/1/status").status_code, 409)
