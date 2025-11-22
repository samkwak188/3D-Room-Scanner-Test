const statusLog = document.querySelector('#statusLog');
const startScanBtn = document.querySelector('#startScanBtn');
const simulateScanBtn = document.querySelector('#simulateScanBtn');
const fileInput = document.querySelector('#fileInput');
const assetName = document.querySelector('#assetName');
const metadataSpan = document.querySelector('#metadata');
const dimensionsSpan = document.querySelector('#dimensions');
const roomViewer = document.querySelector('#roomViewer');
const openArBtn = document.querySelector('#openArBtn');
const copySnippetBtn = document.querySelector('#copySnippet');
const resetBtn = document.querySelector('#resetApp');
const openDocsBtn = document.querySelector('#openDocs');
const bridgeAlert = document.querySelector('#bridgeAlert');

const logStatus = (message) => {
  const item = document.createElement('li');
  const ts = new Date().toLocaleTimeString();
  item.textContent = `[${ts}] ${message}`;
  statusLog.prepend(item);
};

const showBridgeAlert = () => bridgeAlert?.classList.remove('hidden');
const hideBridgeAlert = () => bridgeAlert?.classList.add('hidden');

const simulateCapture = () => {
  logStatus('Simulating RoomPlan capture…');
  setTimeout(() => {
    const fakePayload = {
      usdzUrl: 'https://example.com/fake-room.usdz',
      glbUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
      stats: { area: 42, height: 2.8 },
      roomJson: {
        walls: 6,
        openings: 3,
        furniture: ['sofa', 'table']
      }
    };
    window.dispatchEvent(new CustomEvent('roomscan:result', { detail: fakePayload }));
  }, 1200);
};

const setupBridgeFallback = () => {
  if (window.RoomScanBridge?.startCapture) {
    hideBridgeAlert();
    return;
  }
  showBridgeAlert();
  window.RoomScanBridge = window.RoomScanBridge || {};
  window.RoomScanBridge.startCapture = () => {
    logStatus('Browser preview mode: wrap app in RoomPlan shell for real LiDAR capture.');
    simulateCapture();
  };
  window.RoomScanBridge.cancelCapture = () => {
    logStatus('Simulated capture cancelled.');
  };
};

setupBridgeFallback();

startScanBtn.addEventListener('click', () => {
  logStatus('Requesting room scan…');
  window.RoomScanBridge?.startCapture({
    units: 'meters',
    capturePhotos: true
  });
});

simulateScanBtn.addEventListener('click', () => {
  showBridgeAlert();
  simulateCapture();
});

window.addEventListener('roomscan:result', (event) => {
  const { glbUrl, usdzUrl, stats, roomJson } = event.detail;
  logStatus('✅ Capture finished. Updating viewer.');
  if (glbUrl) {
    roomViewer.src = glbUrl;
    assetName.textContent = glbUrl.split('/').pop();
  } else if (usdzUrl) {
    assetName.textContent = `${usdzUrl.split('/').pop()} (USDZ pending GLB)`;
  }
  metadataSpan.textContent = roomJson
    ? `${roomJson.walls ?? '?'} walls · ${roomJson.openings ?? '?'} openings`
    : 'No metadata';

  dimensionsSpan.textContent = stats
    ? `${stats.area ?? '?'} m² · ${stats.height ?? '?'} m height`
    : '—';
});

fileInput.addEventListener('change', (event) => {
  const [file] = event.target.files ?? [];
  if (!file) return;

  assetName.textContent = file.name;

  if (file.name.endsWith('.glb') || file.name.endsWith('.gltf')) {
    const url = URL.createObjectURL(file);
    roomViewer.src = url;
    metadataSpan.textContent = 'Local preview (not uploaded)';
    dimensionsSpan.textContent = 'Estimating…';
  } else {
    metadataSpan.textContent = 'Queued for conversion';
    logStatus(`Uploaded ${file.name}. Send to worker for USDZ ➜ GLB.`);
  }
});

openArBtn.addEventListener('click', async () => {
  if (roomViewer?.canActivateAR) {
    await roomViewer.activateAR();
  } else {
    logStatus('AR mode unavailable on this device / browser.');
  }
});

copySnippetBtn.addEventListener('click', async () => {
  const snippet = document.querySelector('#bridgeSnippet').innerText.trim();
  await navigator.clipboard.writeText(snippet);
  copySnippetBtn.textContent = 'Copied!';
  setTimeout(() => (copySnippetBtn.textContent = 'Copy snippet'), 2000);
});

resetBtn.addEventListener('click', () => {
  window.location.reload();
});

openDocsBtn.addEventListener('click', () => {
  document.querySelector('.flow').scrollIntoView({ behavior: 'smooth' });
});

