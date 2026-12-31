 

const tag = window.Telegram?.WebApp; 

 

if (tg) { 

  tg.ready(); 

  tg.expand(); 

 

  try { 

    tg.setHeaderColor("#050307"); 

    tg.setBackgroundColor("#050307"); 

  } catch (e) {} 

} 

 

const canvas = document.getElementById("flower"); 

const ctx = canvas.getContext("2d"); 

 

const startButton = document.getElementById("bloomButton"); 

const againButton = document.getElementById("againButton"); 

const message = document.getElementById("message"); 

const intro = document.getElementById("intro"); 

 

const phrase = "я тебя люблю"; 

 

const binary = Array.from( 

  new TextEncoder().encode(phrase) 

).map(byte => 

  byte.toString(2).padStart(8, "0") 

).join(" "); 

 

let W = 0; 

let H = 0; 

let dpr = 1; 

 

let startedAt = 0; 

let running = false; 

let raf = 0; 

 

function resize() { 

  const rect = canvas.getBoundingClientRect(); 

 

  dpr = Math.min(window.devicePixelRatio || 1, 2); 

 

  W = rect.width; 

  H = rect.height; 

 

  canvas.width = W * dpr; 

  canvas.height = H * dpr; 

 

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); 

} 

 

function smooth(a, b, x) { 

  const t = Math.max( 

    0, 

    Math.min(1, (x - a) / (b - a)) 

  ); 

 

  return t * t * (3 - 2 * t); 

} 

 

function drawPetal( 

  cx, cy, angle, length, 

  halfWidth, layer, bloom, morph, time, index 

) { 

  const sway = 

    Math.sin(time * 0.00065 + index * 0.71) * 0.035; 

 

  const open = 

    bloom * (0.88 + 0.12 * Math.sin(time * 0.0008 + index)); 

 

  const len = length * open; 

  const width = halfWidth * (0.22 + 0.78 * open); 

 

  const distance = len * (0.43 + layer * 0.035); 

  const rotation = angle + sway; 

 

  ctx.save(); 

 

  ctx.translate( 

    cx + Math.cos(rotation) * distance, 

    cy + Math.sin(rotation) * distance 

  ); 

 

  ctx.rotate(rotation + Math.PI / 2); 

 

  const rows = 13; 

 

  for (let row = 0; row < rows; row++) { 

    const v = (row + 0.5) / rows; 

 

    const y = (v - 0.5) * len * 1.55; 

 

    const shape = Math.pow( 

      Math.max(0, Math.sin(Math.PI * v)), 

      0.72 

    ); 

 

    const span = width * shape; 

 

    if (span < 2) continue; 

 

    const size = Math.max( 

      6.1, 

      Math.min(9.2, W * 0.020) 

    ); 

 

    ctx.font = `500 ${size}px Georgia, serif`; 

    ctx.textAlign = "center"; 

    ctx.textBaseline = "middle"; 

 

    const binaryLine = (binary + "  ").repeat(4); 

    const phraseLine = (phrase + " · ").repeat(5); 

 

    const alphaBinary = 1 - morph; 

    const alphaPhrase = morph; 

 

    const lineY = 

      y + Math.sin(time * 0.001 + index + row) * 1.4; 

 

    if (alphaBinary > 0.015) { 

      ctx.fillStyle = 

        `rgba(211,157,190,${alphaBinary * 0.72})`; 

 

      ctx.fillText(binaryLine, 0, lineY, span * 2.05); 

    } 

 

    if (alphaPhrase > 0.015) { 

      ctx.fillStyle = 

        `rgba(235,150,185,${alphaPhrase * 0.96})`; 

 

      ctx.fillText(phraseLine, 0, lineY, span * 2.05); 

    } 

  } 

 

  ctx.restore(); 

} 

 

function render(now) { 

  ctx.clearRect(0, 0, W, H); 

 

  const cx = W / 2; 

  const cy = H / 2; 

 

  const unit = Math.min(W, H) / 2.65; 

 

  const elapsed = running 

    ? (now - startedAt) / 1000 

    : 0; 

 

  const bloom = running 

    ? 0.12 + 0.88 * smooth(1, 9, elapsed) 

    : 0.14; 

 

  const morph = running 

    ? smooth(2.6, 7.5, elapsed) 

    : 0; 

 

  const pulse = 

    1 + Math.sin(now * 0.00115) * 0.012; 

 

  // Свет вокруг пиона 

 

  const halo = ctx.createRadialGradient( 

    cx, cy, 2, 

    cx, cy, unit * 2.15 

  ); 

 

  halo.addColorStop( 

    0, 

    "rgba(227,91,150,.19)" 

  ); 

 

  halo.addColorStop( 

    0.45, 

    "rgba(117,39,82,.09)" 

  ); 

 

  halo.addColorStop( 

    1, 

    "rgba(0,0,0,0)" 

  ); 

 

  ctx.fillStyle = halo; 

  ctx.fillRect(0, 0, W, H); 

 

  // Три слоя лепестков пиона 

 

  const layers = [ 

    { 

      count: 13, 

      len: 1.18, 

      width: 0.56, 

      offset: 0.12 

    }, 

    { 

      count: 11, 

      len: 1.02, 

      width: 0.52, 

      offset: 0.37 

    }, 

    { 

      count: 9, 

      len: 0.78, 

      width: 0.43, 

      offset: 0.05 

    } 

  ]; 

 

  layers.forEach((layer, li) => { 

    const layerBloom = running 

      ? smooth( 

          1 + li * 0.75, 

          8.7 + li * 0.3, 

          elapsed 

        ) 

      : 0.12; 

 

    for (let i = 0; i < layer.count; i++) { 

      const angle = 

        (Math.PI * 2 * i / layer.count) + 

        layer.offset; 

 

      drawPetal( 

        cx, 

        cy, 

        angle, 

        unit * layer.len * pulse, 

        unit * layer.width, 

        li, 

        layerBloom, 

        morph, 

        now, 

        i + li * 17 

      ); 

    } 

  }); 

 

  // Светящаяся сердцевина 

 

  const centerPulse = 

    1 + Math.sin(now * 0.002) * 0.07; 

 

  const radius = 

    unit * (0.105 + 0.025 * bloom) * centerPulse; 

 

  const centerGlow = ctx.createRadialGradient( 

    cx, cy, 1, 

    cx, cy, radius * 3.5 

  ); 

 

  centerGlow.addColorStop( 

    0, 

    "rgba(255,202,222,.95)" 

  ); 

 

  centerGlow.addColorStop( 

    0.35, 

    "rgba(224,105,158,.65)" 

  ); 

 

  centerGlow.addColorStop( 

    1, 

    "rgba(190,61,119,0)" 

  ); 

 

  ctx.fillStyle = centerGlow; 

  ctx.beginPath(); 

  ctx.arc(cx, cy, radius * 3.5, 0, Math.PI * 2); 

  ctx.fill(); 

 

  ctx.fillStyle = "#ffe0ed"; 

  ctx.font = `${unit * 0.22}px Georgia`; 

  ctx.textAlign = "center"; 

  ctx.textBaseline = "middle"; 

  ctx.fillText("♥", cx, cy); 

 

  // Парящие двоичные символы 

 

  for (let i = 0; i < 24; i++) { 

    const angle = 

      i * 2.399 + now * 0.00007; 

 

    const orbit = 

      unit * (1.45 + 0.22 * Math.sin(i * 1.7 + now * 0.0004)); 

 

    const x = cx + Math.cos(angle) * orbit; 

    const y = cy + Math.sin(angle) * orbit * 0.82; 

 

    const alpha = 

      0.12 + 0.15 * ( 

        0.5 + 0.5 * Math.sin(now * 0.001 + i) 

      ); 

 

    ctx.fillStyle = 

      `rgba(222,146,182,${alpha})`; 

 

    ctx.font = "8px monospace"; 

    ctx.textAlign = "center"; 

 

    ctx.fillText( 

      i % 2 ? "0101" : "1010", 

      x, 

      y 

    ); 

  } 

 

  // Смена признания 

 

  if (running) { 

    if (elapsed < 2.6) { 

      message.textContent = binary; 

 

      intro.textContent = 

        "Сначала это было лишь тихим сигналом…"; 

 

    } else if (elapsed < 7.5) { 

      message.textContent = 

        "0101  →  я тебя люблю"; 

 

      intro.textContent = 

        "Код постепенно превращается в признание."; 

 

    } else { 

      message.textContent = 

        "я тебя люблю · я тебя люблю · я тебя люблю"; 

 

      intro.textContent = 

        "Каждый лепесток хранит одно и то же чувство."; 

    } 

  } 

 

  // Непрерывная анимация 

 

  if (running) { 

    raf = requestAnimationFrame(render); 

  } 

} 

 

function startBloom() { 

  running = true; 

 

  startedAt = performance.now(); 

 

  cancelAnimationFrame(raf); 

 

  startButton.hidden = true; 

  againButton.hidden = false; 

 

  message.textContent = binary; 

 

  intro.textContent = 

    "Слушай, как расшифровывается моё сердце…"; 

 

  if (tg?.HapticFeedback) { 

    tg.HapticFeedback.impactOccurred("light"); 

  } 

 

  raf = requestAnimationFrame(render); 

} 

 

startButton.addEventListener( 

  "click", 

  startBloom 

); 

 

againButton.addEventListener( 

  "click", 

  startBloom 

); 

 

window.addEventListener("resize", resize); 

 

resize(); 

render(performance.now()); 