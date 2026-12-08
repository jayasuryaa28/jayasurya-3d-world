import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

export function createMarbleTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#efe8db';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle warm patches
  for (let i = 0; i < 36; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 40 + Math.random() * 120;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(218, 202, 180, 0.22)');
    g.addColorStop(1, 'rgba(239, 232, 219, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Organic veins
  for (let v = 0; v < 16; v++) {
    ctx.beginPath();
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 14; s++) {
      x += (Math.random() - 0.35) * 48;
      y += (Math.random() - 0.35) * 48;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(176, 152, 128, ${0.12 + Math.random() * 0.16})`;
    ctx.lineWidth = 0.8 + Math.random() * 1.8;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTerracottaTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c4623c';
  ctx.fillRect(0, 0, 512, 512);

  // Rich Tuscan plaster mottling
  for (let i = 0; i < 110; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 18 + Math.random() * 75;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const warm = Math.random() > 0.45;
    g.addColorStop(
      0,
      warm ? 'rgba(226, 128, 80, 0.24)' : 'rgba(138, 58, 32, 0.2)'
    );
    g.addColorStop(1, 'rgba(196, 98, 60, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Fine mineral grain
  const img = ctx.getImageData(0, 0, 512, 512);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 14;
    d[i] = Math.min(255, Math.max(0, d[i] + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n * 0.85));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n * 0.7));
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGoldenOrbTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, '#9c4422');
  g.addColorStop(0.35, '#e3a85f');
  g.addColorStop(0.65, '#ffecc8');
  g.addColorStop(1, '#c4622d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 24; i++) {
    ctx.beginPath();
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 10; s++) {
      x += (Math.random() - 0.4) * 70;
      y += (Math.random() - 0.4) * 70;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(255, 240, 210, 0.35)';
    ctx.lineWidth = 1.5 + Math.random() * 3;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCloudSpriteTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  g.addColorStop(0, 'rgba(255, 252, 247, 0.85)');
  g.addColorStop(0.45, 'rgba(250, 243, 232, 0.42)');
  g.addColorStop(1, 'rgba(247, 240, 228, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
