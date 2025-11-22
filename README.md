# RoomScan Lite – Hybrid Web App

Simple static web experience that demonstrates how to pair a native RoomPlan capture flow with a web-based control center for viewing, annotating, and presenting room scans during a hackathon.

## Features

- **Web-first UI.** All navigation, galleries, and sharing live in regular HTML/CSS/JS so it runs as a PWA or inside a WebView.
- **Native capture hook.** The `Start Room Scan` button calls `window.RoomScanBridge.startCapture`, which you implement via Capacitor, React Native, or a custom WKWebView message handler. That native bridge hosts Apple’s RoomPlan scanner.
- **3D model viewer.** Uses `<model-viewer>` to load GLB models, orbit, zoom, auto-rotate, and activate AR Quick Look where available.
- **File drop + simulation.** Drag-and-drop GLB/USDZ files to preview in the browser, or hit “Simulate Capture” to emulate the native bridge for demos without hardware.
- **Copy-ready bridge contract.** JavaScript snippet describing the expected APIs is embedded so teammates can wire the native side quickly.

## Running locally

This is a plain static site—no build step required.

```bash
cd "/Users/samkwak/Desktop/1. A this is it"
python3 -m http.server 5173
```

Then open [http://localhost:5173](http://localhost:5173) on desktop or iOS Safari. (Any static file server works; `http-server`, `serve`, etc.)

## Wiring the native capture bridge

1. Embed the site inside a WebView (Capacitor, React Native WebView, or WKWebView).
2. Implement `window.RoomScanBridge.startCapture` on the native side. When invoked:
   - Present `RoomCaptureView`.
   - On success, export USDZ plus optional GLB, upload or share file URLs, then call `window.RoomScanBridge.deliverResult`.
   - On failure/cancel, dispatch `roomscan:error` events (optional).
3. The web UI listens for the `roomscan:result` event and updates the model viewer.

Example native-to-web payload:

```json
{
  "usdzUrl": "https://storage.example.com/room_123.usdz",
  "glbUrl": "https://storage.example.com/room_123.glb",
  "stats": { "area": 38.5, "height": 2.7 },
  "roomJson": { "walls": 5, "openings": 2, "furniture": ["bed", "desk"] }
}
```

## Suggested hackathon demo flow

1. Walk through the architecture cards (web kickoff → native capture → web processing).
2. Tap “Start Room Scan” on a LiDAR iPhone/iPad to show the native RoomPlan view.
3. After capture, let judges orbit/zoom the 3D model inside the viewer section.
4. Share the exported USDZ/GLB with a presigned link or QR code shown in the web app.

## Extending after the hackathon

- Plug in Supabase or Firebase storage for accounts + asset metadata.
- Add a worker (Lambda/Fly/Cloudflare) that converts USDZ → GLB using `usdrecord`.
- Store parametric RoomPlan JSON for semantic queries (wall lengths, openings, recognized furniture).
- Offer a photogrammetry fallback (Meshroom or RealityKit Object Capture) for non-LiDAR devices.

## References

- Apple RoomPlan docs – <https://developer.apple.com/documentation/roomplan>
- `<model-viewer>` component – <https://modelviewer.dev/>
- Example Swift RoomPlan project – <https://github.com/iamvatsalpatel/RoomCapture-iOS-App>

