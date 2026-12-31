const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  try { tg.setHeaderColor("#fff1f6"); tg.setBackgroundColor("#fff1f6"); } catch (_) {}
}

const canvas = document.getElementById("flower");
const ctx = canvas.getContext("2d");
const bloomButton = document.getElementById("bloomButton");
const againButton = document.getElementById("againButton");
const message = document.getElementById("message");

let width = 0, height = 0, dpr = 1;
let progress = 0, target = 0, started = false, raf = 0;
const phrase = "я тебя люблю";
const particles = Array.from({length: 55}, (_, i) => ({
  a: i * 2.399, r: 0.25 + (i % 9) / 11, s: 1.2 + (i % 3) * .7,
  phase: i * .73
}));

function resize() {
  const rect = canvas.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = rect.width; height = rect.height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw();
}
window.addEventListener("resize", resize);

function ease(t) { return 1 - Math.pow(1 - t, 3); }

function draw() {
  ctx.clearRect(0, 0, width, height);
  const cx = width / 2, cy = height / 2;
  const unit = Math.min(width, height) / 2.65;
  const p = ease(progress);

  // Soft halo
  const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, unit * 2.15);
  halo.addColorStop(0, "rgba(255,139,185,.13)");
  halo.addColorStop(1, "rgba(255,139,185,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);

  // Text follows a set of overlapping petal curves, creating a word-built flower.
  const petalCount = 9;
  for (let petal = 0; petal < petalCount; petal++) {
    const base = (Math.PI * 2 * petal) / petalCount - Math.PI / 2;
    const steps = 62;
    for (let j = 0; j < steps; j++) {
      const t = (j + .5) / steps;
      const radius = (0.25 + 1.48 * Math.sin(Math.PI * t)) * unit * p;
      const spread = (t - .5) * 1.05;
      const angle = base + spread;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      const delay = Math.max(0, (1 - t) * .22 + (petal % 3) * .018);
      const alpha = Math.max(0, Math.min(1, (progress - delay) / .48));
      if (alpha <= 0) continue;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle + Math.PI / 2);
      const hue = 330 + Math.sin(t * Math.PI) * 12 + petal * 1.1;
      ctx.fillStyle = `hsla(${hue}, 66%, ${57 + t * 9}%, ${alpha * .92})`;
      ctx.font = `500 ${Math.max(7, unit * .067)}px Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(phrase, 0, 0);
      ctx.restore();
    }
  }

  // A small heart blooms in the middle.
  if (p > .35) {
    const a = Math.min(1, (p - .35) * 2.8);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = "#d94e88";
    ctx.font = ` ${unit * .32}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("♥", cx, cy + 2);
    ctx.restore();
  }

  // Floating sparkles
  particles.forEach((star, i) => {
    const orbit = unit * (1.45 + .22 * Math.sin(star.phase));
    const a = star.a + performance.now() * .00012;
    const x = cx + Math.cos(a) * orbit * p;
    const y = cy + Math.sin(a) * orbit * p;
    const alpha = Math.max(0, p * (.35 + .35 * Math.sin(performance.now() * .002 + star.phase)));
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, star.s, 0, Math.PI * 2);
    ctx.fill();
  });
}

function animate() {
  progress += (target - progress) * .055;
  if (Math.abs(target - progress) < .001) progress = target;
  draw();
  if (progress !== target || target > 0) raf = requestAnimationFrame(animate);
}

function bloom() {
  started = true;
  target = 1;
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(animate);
  bloomButton.hidden = true;
  againButton.hidden = false;
  message.textContent = "Сколько бы раз я ни повторяла — это всё равно будет мало. ♥";
  if (tg?.HapticFeedback) tg.HapticFeedback.impactOccurred("light");
}
function replay() {
  target = 0;
  cancelAnimationFrame(raf);
  const reset = () => {
    progress += (0 - progress) * .12;
    if (progress < .005) {
      progress = 0;
      draw();
      bloomButton.hidden = false;
      againButton.hidden = true;
      message.textContent = "Каждый лепесток — маленькое «я тебя люблю».";
      return;
    }
    draw();
    raf = requestAnimationFrame(reset);
  };
  raf = requestAnimationFrame(reset);
}

bloomButton.addEventListener("click", bloom);
againButton.addEventListener("click", () => { replay(); });
resize();
