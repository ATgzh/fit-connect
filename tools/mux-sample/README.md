# Mux sample experiment

Use this only with a development environment, permitted test recordings and no client material. No live Mux action is required to run the local mobile demo or the mock tests. Review [the plan and blank test sheet](../../docs/VIDEO_PLAN.md) before uploading.

## Local checks

From this directory use Python 3.11 and uv.

```sh
uv sync --locked --python 3.11
uv run --locked python -m unittest -v
```

The tests use simulated Mux responses and an ephemeral signing key. They do not establish live provider behavior.

## Device experiment

1. Check the development account, [current limits and pricing](https://www.mux.com/pricing) and availability of master export. Use a free development environment. Stop if billing is required. Do not enable usage billing without approval. Prepare the three phone samples in the test sheet.
2. Set `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `MUX_SIGNING_KEY_ID` and `MUX_SIGNING_KEY_BASE64` privately in the server process environment. Use development Video read/write credentials and the base64-encoded PEM signing key from the same environment. Keep them out of Git, the mobile app, shell history and chat.
3. Start a single local process without access logging.

```sh
uv run --locked uvicorn probe:app --host 127.0.0.1 --port 8765 --no-access-log
```

4. Open [the local page](http://127.0.0.1:8765) in a browser with native HLS support. For a USB-connected Android test device with debugging configured, run `adb reverse tcp:8765 tcp:8765` and use the same loopback URL on the phone. On iOS a trusted loopback forwarding setup is required. Keep this unauthenticated tool off public networks.
5. Select one slot and its short file. Confirm permission, upload once and record the elapsed upload time. **Check status / refresh** polls Mux and obtains a five-minute signed playback link only when ready. Record startup time, playback resolution and movement detail. Browser metadata alone cannot establish preserved frame rate. Leave unmeasured fields blank.
6. The first slot requests a temporary [master export](https://www.mux.com/docs/guides/download-for-offline-editing). Check status again if the master is still processing. Download it locally outside the repository and compare it with the original. Record the result in the test sheet. Compare the second recording at half speed and the third in dim light.
7. Delete test assets and abandoned attempts in the development dashboard and verify removal. Stop the process when finished. Temporary links and upload URLs are sensitive. Do not share them or record network traces containing them.

The page uses one direct PUT for each short sample. The server keeps three upload identifiers in memory. Restarting forgets those identifiers and does not remove provider assets. Check the dashboard before retrying an interrupted attempt. Recovery, account authorization and webhook reconciliation belong to the connected pilot after the device test.

See the Mux guides for [direct upload](https://www.mux.com/docs/guides/upload-files-directly) and [signed playback](https://www.mux.com/docs/guides/secure-video-playback).
