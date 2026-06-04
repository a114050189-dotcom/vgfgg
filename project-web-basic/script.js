const canvas = document.getElementById("foldCanvas");
const ctx = canvas.getContext("2d");

let width = 0;
let height = 0;
let dpr = 1;
let pointerX = 0.5;
let pointerY = 0.5;
let folds = [];

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.max(26, Math.floor(width / 38));
  folds = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    len: 90 + Math.random() * 260,
    angle: Math.random() * Math.PI * 2,
    speed: 0.18 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2,
    hue: i % 3 === 0 ? 322 : i % 3 === 1 ? 266 : 154
  }));
}

function drawGrid(time) {
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 1;

  const gap = 58;
  const warpX = (pointerX - 0.5) * 30;
  const warpY = (pointerY - 0.5) * 30;

  for (let x = -gap; x < width + gap; x += gap) {
    ctx.beginPath();
    for (let y = 0; y <= height; y += 24) {
      const wave = Math.sin(y * 0.012 + time * 0.0007 + x * 0.01) * 10;
      const px = x + wave + warpX;
      if (y === 0) ctx.moveTo(px, y);
      else ctx.lineTo(px, y);
    }
    ctx.strokeStyle = "rgba(255,255,255,.12)";
    ctx.stroke();
  }

  for (let y = -gap; y < height + gap; y += gap) {
    ctx.beginPath();
    for (let x = 0; x <= width; x += 24) {
      const wave = Math.cos(x * 0.012 + time * 0.0006 + y * 0.01) * 8;
      const py = y + wave + warpY;
      if (x === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.strokeStyle = "rgba(103,255,191,.08)";
    ctx.stroke();
  }
  ctx.restore();
}

function drawFolds(time) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const fold of folds) {
    fold.y -= fold.speed;
    fold.x += Math.sin(time * 0.0004 + fold.phase) * 0.22;

    if (fold.y < -fold.len) {
      fold.y = height + fold.len;
      fold.x = Math.random() * width;
    }

    const pulse = 0.5 + Math.sin(time * 0.002 + fold.phase) * 0.5;
    const angle = fold.angle + Math.sin(time * 0.0005 + fold.phase) * 0.8;
    const x2 = fold.x + Math.cos(angle) * fold.len;
    const y2 = fold.y + Math.sin(angle) * fold.len;
    const mx = (fold.x + x2) / 2 + Math.sin(time * 0.001 + fold.phase) * 44;
    const my = (fold.y + y2) / 2 + Math.cos(time * 0.001 + fold.phase) * 44;

    const grad = ctx.createLinearGradient(fold.x, fold.y, x2, y2);
    grad.addColorStop(0, `hsla(${fold.hue}, 100%, 62%, 0)`);
    grad.addColorStop(0.48, `hsla(${fold.hue}, 100%, 64%, ${0.18 + pulse * 0.26})`);
    grad.addColorStop(1, "rgba(103,255,191,0)");

    ctx.beginPath();
    ctx.moveTo(fold.x, fold.y);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1 + pulse * 2.4;
    ctx.shadowBlur = 18;
    ctx.shadowColor = `hsla(${fold.hue}, 100%, 62%, .45)`;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPortal(time) {
  const cx = width * (0.68 + (pointerX - 0.5) * 0.04);
  const cy = height * (0.42 + (pointerY - 0.5) * 0.04);
  const radius = Math.min(width, height) * 0.34;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(time * 0.00008);

  for (let i = 0; i < 7; i++) {
    const r = radius * (0.35 + i * 0.11);
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.08) {
      const wave = Math.sin(a * 7 + time * 0.001 + i) * 12;
      const x = Math.cos(a) * (r + wave);
      const y = Math.sin(a) * (r + wave);
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = i % 2 ? "rgba(255,46,158,.18)" : "rgba(103,255,191,.12)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.restore();
}

function animate(time) {
  ctx.clearRect(0, 0, width, height);

  const bg = ctx.createRadialGradient(width * 0.66, height * 0.38, 0, width * 0.66, height * 0.38, Math.max(width, height) * 0.78);
  bg.addColorStop(0, "rgba(255,46,158,.18)");
  bg.addColorStop(0.35, "rgba(141,91,255,.08)");
  bg.addColorStop(1, "rgba(5,7,11,1)");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  drawPortal(time);
  drawGrid(time);
  drawFolds(time);

  requestAnimationFrame(animate);
}

function setActiveLink() {
  const sections = [...document.querySelectorAll("section[id]")];
  const links = [...document.querySelectorAll(".links a")];
  const current = sections
    .filter(section => section.getBoundingClientRect().top < window.innerHeight * 0.42)
    .at(-1);

  links.forEach(link => {
    const active = current && link.getAttribute("href") === `#${current.id}`;
    link.style.color = active ? "#67ffbf" : "";
    link.style.background = active ? "rgba(103,255,191,.08)" : "";
  });
}

window.addEventListener("resize", resize);
window.addEventListener("scroll", setActiveLink, { passive: true });
window.addEventListener("pointermove", event => {
  pointerX = event.clientX / Math.max(window.innerWidth, 1);
  pointerY = event.clientY / Math.max(window.innerHeight, 1);
});

resize();
setActiveLink();
requestAnimationFrame(animate);
