/**
 * Interactive HTML5 Canvas visualizers for Rushita's Calculus & AI Observatory.
 */

const COLORS = {
  bg: "#070b17",
  grid: "rgba(148, 163, 184, 0.12)",
  axis: "rgba(148, 163, 184, 0.42)",
  amber: "#f4b942",
  amberSoft: "rgba(244, 185, 66, 0.28)",
  cyan: "#38bdf8",
  cyanSoft: "rgba(56, 189, 248, 0.24)",
  emerald: "#34d399",
  rose: "#fb7185",
  text: "#cbd5e1"
};

/**
 * Keeps a canvas crisp on Retina / HiDPI screens and invokes onResize when dimensions change.
 */
function bindHiDPICanvas(canvas, onResize) {
  let width = 0;
  let height = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    onResize(ctx, width, height);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return () => ({
    ctx: canvas.getContext("2d"),
    width,
    height
  });
}

function drawAxes(ctx, width, height, xMin, xMax, yMin, yMax) {
  const toX = (x) => ((x - xMin) / (xMax - xMin)) * width;
  const toY = (y) => height - ((y - yMin) / (yMax - yMin)) * height;

  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = Math.ceil(xMin); gx <= Math.floor(xMax); gx += 1) {
    const px = toX(gx);
    ctx.moveTo(px, 0);
    ctx.lineTo(px, height);
  }
  for (let gy = Math.ceil(yMin); gy <= Math.floor(yMax); gy += 1) {
    const py = toY(gy);
    ctx.moveTo(0, py);
    ctx.lineTo(width, py);
  }
  ctx.stroke();

  ctx.strokeStyle = COLORS.axis;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  if (yMin <= 0 && yMax >= 0) {
    const py0 = toY(0);
    ctx.moveTo(0, py0);
    ctx.lineTo(width, py0);
  }
  if (xMin <= 0 && xMax >= 0) {
    const px0 = toX(0);
    ctx.moveTo(px0, 0);
    ctx.lineTo(px0, height);
  }
  ctx.stroke();

  return { toX, toY };
}

function drawArrow(ctx, x1, y1, x2, y2, color, width = 2, head = 7) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
}

/* ============================================================
   0. HERO 3D WAVE MANIFOLD CANVAS
   ============================================================ */
export function initHeroCanvas(getScrollProgress) {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;

  let mouseX = 0.5;
  let mouseY = 0.5;
  window.addEventListener("pointermove", (e) => {
    mouseX = e.clientX / Math.max(window.innerWidth, 1);
    mouseY = e.clientY / Math.max(window.innerHeight, 1);
  });

  const getDims = bindHiDPICanvas(canvas, () => {});
  let t = 0;

  function render() {
    const { ctx, width, height } = getDims();
    if (width && height) {
      ctx.clearRect(0, 0, width, height);
      t += 0.015;
      const scrollBoost = getScrollProgress() * 2.2;
      const cols = 34;
      const rows = 18;
      const tiltX = (mouseY - 0.5) * 0.25;
      const tiltY = (mouseX - 0.5) * 0.3;

      for (let r = 0; r < rows; r++) {
        ctx.beginPath();
        const depth = r / (rows - 1);
        const alpha = 0.08 + depth * 0.34;
        ctx.strokeStyle = r % 3 === 0
          ? `rgba(244, 185, 66, ${alpha})`
          : `rgba(56, 189, 248, ${alpha})`;
        ctx.lineWidth = 1 + depth * 0.8;

        for (let c = 0; c <= cols; c++) {
          const u = (c / cols) * 2 - 1;
          const v = (r / (rows - 1)) * 2 - 1;
          const z =
            Math.sin(u * 3.1 + t + scrollBoost) * Math.cos(v * 2.5 - t * 0.6) * 0.22 +
            Math.exp(-((u - (mouseX - 0.5) * 1.4) ** 2 + (v - (mouseY - 0.5) * 1.4) ** 2) * 3.5) * 0.16;

          const perspective = 1 / (1.55 - v * 0.45);
          const px = width * 0.5 + (u + tiltY * 0.35) * width * 0.44 * perspective;
          const py = height * 0.58 + (v * 0.45 - z + tiltX * 0.35) * height * 0.42 * perspective;

          if (c === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}

/* ============================================================
   1. DIFFERENTIATION & TAYLOR LAB
   ============================================================ */
export function initDifferentiationLab() {
  const canvas = document.getElementById("diff-canvas");
  const select = document.getElementById("diff-fn-select");
  const slider = document.getElementById("diff-x-slider");
  const taylorToggle = document.getElementById("diff-taylor-toggle");
  const xLabel = document.getElementById("diff-x-val");
  const fxOut = document.getElementById("diff-fx");
  const dfxOut = document.getElementById("diff-dfx");
  const d2fxOut = document.getElementById("diff-d2fx");

  const functions = {
    cubic: (x) => 0.25 * x * x * x - x,
    sigmoid: (x) => 1 / (1 + Math.exp(-x * 1.5)),
    wave: (x) => Math.sin(1.6 * x) + 0.2 * x * x
  };

  let draw = () => {};

  const getDims = bindHiDPICanvas(canvas, () => draw());

  draw = () => {
    const { ctx, width, height } = getDims();
    if (!width || !height) return;

    const fn = functions[select.value];
    const x0 = parseFloat(slider.value);
    const h = 0.001;
    const y0 = fn(x0);
    const df = (fn(x0 + h) - fn(x0 - h)) / (2 * h);
    const d2f = (fn(x0 + h) - 2 * y0 + fn(x0 - h)) / (h * h);

    xLabel.textContent = x0.toFixed(2);
    fxOut.textContent = y0.toFixed(3);
    dfxOut.textContent = df.toFixed(3);
    d2fxOut.textContent = d2f.toFixed(3);

    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, width, height);

    const xMin = -3.2;
    const xMax = 3.2;
    const yMin = select.value === "sigmoid" ? -0.4 : -2.5;
    const yMax = select.value === "sigmoid" ? 1.5 : 2.5;
    const { toX, toY } = drawAxes(ctx, width, height, xMin, xMax, yMin, yMax);

    // 2nd-order Taylor parabola
    if (taylorToggle.checked) {
      ctx.strokeStyle = "rgba(52, 211, 153, 0.8)";
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const x = xMin + (i / 180) * (xMax - xMin);
        const dx = x - x0;
        const y = y0 + df * dx + 0.5 * d2f * dx * dx;
        if (i === 0) ctx.moveTo(toX(x), toY(y));
        else ctx.lineTo(toX(x), toY(y));
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Main curve f(x)
    ctx.strokeStyle = COLORS.cyan;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let i = 0; i <= 240; i++) {
      const x = xMin + (i / 240) * (xMax - xMin);
      const y = fn(x);
      if (i === 0) ctx.moveTo(toX(x), toY(y));
      else ctx.lineTo(toX(x), toY(y));
    }
    ctx.stroke();

    // Tangent line
    ctx.strokeStyle = COLORS.amber;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const tSpan = 1.45;
    ctx.moveTo(toX(x0 - tSpan), toY(y0 - df * tSpan));
    ctx.lineTo(toX(x0 + tSpan), toY(y0 + df * tSpan));
    ctx.stroke();

    // Point marker
    ctx.fillStyle = COLORS.amber;
    ctx.beginPath();
    ctx.arc(toX(x0), toY(y0), 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Legend
    ctx.font = "12px 'JetBrains Mono', monospace";
    ctx.fillStyle = COLORS.cyan;
    ctx.fillText("f(x)", 14, 22);
    ctx.fillStyle = COLORS.amber;
    ctx.fillText("Tangent f'(x0)", 62, 22);
    if (taylorToggle.checked) {
      ctx.fillStyle = COLORS.emerald;
      ctx.fillText("2nd-order Taylor", 185, 22);
    }
  };

  select.addEventListener("change", draw);
  slider.addEventListener("input", draw);
  taylorToggle.addEventListener("change", draw);
  draw();
}

/* ============================================================
   2. INTEGRATION & PROBABILITY LAB
   ============================================================ */
export function initIntegrationLab() {
  const canvas = document.getElementById("int-canvas");
  const select = document.getElementById("int-fn-select");
  const nSlider = document.getElementById("int-n-slider");
  const bSlider = document.getElementById("int-b-slider");
  const nLabel = document.getElementById("int-n-val");
  const bLabel = document.getElementById("int-b-val");
  const riemannOut = document.getElementById("int-riemann");
  const exactOut = document.getElementById("int-exact");
  const errOut = document.getElementById("int-error");

  const configs = {
    gaussian: {
      a: -2.5,
      xMin: -3.0,
      xMax: 3.0,
      yMax: 0.52,
      bMin: -2.0,
      bMax: 2.8,
      fn: (x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI)
    },
    beta: {
      a: 0,
      xMin: -0.1,
      xMax: 1.15,
      yMax: 1.75,
      bMin: 0.1,
      bMax: 1.0,
      fn: (x) => (x >= 0 && x <= 1 ? 6 * x * (1 - x) : 0)
    },
    roc: {
      a: 0,
      xMin: -0.08,
      xMax: 1.1,
      yMax: 1.15,
      bMin: 0.1,
      bMax: 1.0,
      fn: (x) => (x >= 0 && x <= 1 ? Math.pow(x, 0.35) : 0)
    }
  };

  function simpsonIntegral(fn, a, b, steps = 400) {
    const n = steps % 2 === 0 ? steps : steps + 1;
    const h = (b - a) / n;
    let sum = fn(a) + fn(b);
    for (let i = 1; i < n; i++) {
      sum += (i % 2 === 0 ? 2 : 4) * fn(a + i * h);
    }
    return (h / 3) * sum;
  }

  let draw = () => {};
  const getDims = bindHiDPICanvas(canvas, () => draw());

  function syncBounds() {
    const cfg = configs[select.value];
    bSlider.min = String(cfg.bMin);
    bSlider.max = String(cfg.bMax);
    if (parseFloat(bSlider.value) > cfg.bMax || parseFloat(bSlider.value) < cfg.bMin) {
      bSlider.value = String(((cfg.bMin + cfg.bMax) * 0.65).toFixed(2));
    }
    draw();
  }

  draw = () => {
    const { ctx, width, height } = getDims();
    if (!width || !height) return;

    const cfg = configs[select.value];
    const n = parseInt(nSlider.value, 10);
    const b = parseFloat(bSlider.value);
    const a = cfg.a;

    nLabel.textContent = String(n);
    bLabel.textContent = b.toFixed(2);

    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, width, height);

    const { toX, toY } = drawAxes(ctx, width, height, cfg.xMin, cfg.xMax, -0.06, cfg.yMax);

    // Riemann midpoint rectangles
    const dx = (b - a) / n;
    let riemannSum = 0;

    for (let i = 0; i < n; i++) {
      const xLeft = a + i * dx;
      const xMid = xLeft + dx * 0.5;
      const val = cfg.fn(xMid);
      riemannSum += val * dx;

      const px = toX(xLeft);
      const pw = toX(xLeft + dx) - px;
      const py = toY(val);
      const ph = toY(0) - py;

      ctx.fillStyle = COLORS.cyanSoft;
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, pw, ph);
    }

    // Curve
    ctx.strokeStyle = COLORS.amber;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let i = 0; i <= 240; i++) {
      const x = cfg.xMin + (i / 240) * (cfg.xMax - cfg.xMin);
      const y = cfg.fn(x);
      if (i === 0) ctx.moveTo(toX(x), toY(y));
      else ctx.lineTo(toX(x), toY(y));
    }
    ctx.stroke();

    const exact = simpsonIntegral(cfg.fn, a, b);
    riemannOut.textContent = riemannSum.toFixed(4);
    exactOut.textContent = exact.toFixed(4);
    errOut.textContent = Math.abs(exact - riemannSum).toFixed(4);

    ctx.font = "12px 'JetBrains Mono', monospace";
    ctx.fillStyle = COLORS.amber;
    ctx.fillText(`∫[${a.toFixed(1)}, ${b.toFixed(2)}] f(x) dx`, 14, 22);
  };

  select.addEventListener("change", syncBounds);
  nSlider.addEventListener("input", draw);
  bSlider.addEventListener("input", draw);
  syncBounds();
}

/* ============================================================
   3. GRADIENT DESCENT CONTOUR LAB
   ============================================================ */
export function initGradientLab() {
  const canvas = document.getElementById("grad-canvas");
  const lrSlider = document.getElementById("grad-lr-slider");
  const lrLabel = document.getElementById("grad-lr-val");
  const momToggle = document.getElementById("grad-momentum-toggle");
  const resetBtn = document.getElementById("grad-reset-btn");
  const posOut = document.getElementById("grad-pos");
  const lossOut = document.getElementById("grad-loss");
  const normOut = document.getElementById("grad-norm");

  // Multi-basin non-convex loss function
  const loss = (x, y) =>
    0.22 * (x * x + y * y) + 0.55 * Math.sin(1.4 * x) * Math.cos(1.4 * y) + 0.65;

  const grad = (x, y) => [
    0.44 * x + 0.77 * Math.cos(1.4 * x) * Math.cos(1.4 * y),
    0.44 * y - 0.77 * Math.sin(1.4 * x) * Math.sin(1.4 * y)
  ];

  const domain = 2.8;
  let w = [1.85, 1.45];
  let v = [0, 0];
  let path = [[...w]];
  let contourImage = null;
  let contourW = 0;
  let contourH = 0;

  function buildContourCache(ctx, width, height) {
    const img = ctx.createImageData(Math.floor(width), Math.floor(height));
    const data = img.data;
    const iw = img.width;
    const ih = img.height;

    for (let py = 0; py < ih; py++) {
      const y = domain - (py / ih) * (2 * domain);
      for (let px = 0; px < iw; px++) {
        const x = -domain + (px / iw) * (2 * domain);
        const l = loss(x, y);
        const band = Math.abs(Math.sin(l * 9.0));
        const contourBoost = band < 0.08 ? 34 : 0;

        const norm = Math.min(Math.max((l - 0.15) / 3.4, 0), 1);
        const idx = (py * iw + px) * 4;
        data[idx] = Math.round(10 + norm * 42 + contourBoost);
        data[idx + 1] = Math.round(16 + (1 - norm) * 46 + contourBoost);
        data[idx + 2] = Math.round(36 + (1 - norm) * 65 + contourBoost);
        data[idx + 3] = 255;
      }
    }
    contourImage = img;
    contourW = iw;
    contourH = ih;
  }

  const getDims = bindHiDPICanvas(canvas, (ctx, wPx, hPx) => {
    buildContourCache(ctx, wPx, hPx);
  });

  function resetPath(nx = 1.85, ny = 1.45) {
    w = [nx, ny];
    v = [0, 0];
    path = [[...w]];
  }

  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = -domain + ((e.clientX - rect.left) / rect.width) * (2 * domain);
    const y = domain - ((e.clientY - rect.top) / rect.height) * (2 * domain);
    resetPath(x, y);
  });

  resetBtn.addEventListener("click", () => resetPath());

  let tick = 0;
  function animate() {
    const { ctx, width, height } = getDims();
    if (width && height) {
      if (!contourImage || contourW !== Math.floor(width) || contourH !== Math.floor(height)) {
        buildContourCache(ctx, width, height);
      }
      ctx.putImageData(contourImage, 0, 0);

      const toX = (x) => ((x + domain) / (2 * domain)) * width;
      const toY = (y) => ((domain - y) / (2 * domain)) * height;

      // Subtle vector field showing -grad(L)
      for (let gx = -2.2; gx <= 2.21; gx += 0.55) {
        for (let gy = -2.2; gy <= 2.21; gy += 0.55) {
          const [dx, dy] = grad(gx, gy);
          const mag = Math.hypot(dx, dy) || 1;
          const sx = toX(gx);
          const sy = toY(gy);
          const scale = 12 / Math.max(mag, 0.7);
          drawArrow(
            ctx,
            sx,
            sy,
            sx - dx * scale,
            sy + dy * scale,
            "rgba(148, 163, 184, 0.35)",
            1,
            4
          );
        }
      }

      // Advance optimizer every 3 frames
      const lr = parseFloat(lrSlider.value);
      lrLabel.textContent = lr.toFixed(2);
      tick++;
      const [gx, gy] = grad(w[0], w[1]);
      const gNorm = Math.hypot(gx, gy);

      if (tick % 3 === 0 && gNorm > 0.008 && path.length < 240) {
        const beta = momToggle.checked ? 0.78 : 0;
        v[0] = beta * v[0] - lr * gx;
        v[1] = beta * v[1] - lr * gy;
        w[0] = Math.max(-domain, Math.min(domain, w[0] + v[0]));
        w[1] = Math.max(-domain, Math.min(domain, w[1] + v[1]));
        path.push([...w]);
      }

      // Draw trajectory
      if (path.length > 1) {
        ctx.strokeStyle = COLORS.amber;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        path.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(toX(pt[0]), toY(pt[1]));
          else ctx.lineTo(toX(pt[0]), toY(pt[1]));
        });
        ctx.stroke();
      }

      // Current gradient vector & weight dot
      const cx = toX(w[0]);
      const cy = toY(w[1]);
      drawArrow(ctx, cx, cy, cx - gx * 22, cy + gy * 22, COLORS.emerald, 2.2, 6);

      ctx.fillStyle = COLORS.amber;
      ctx.beginPath();
      ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      posOut.textContent = `(${w[0].toFixed(2)}, ${w[1].toFixed(2)})`;
      lossOut.textContent = loss(w[0], w[1]).toFixed(3);
      normOut.textContent = gNorm.toFixed(3);
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}

/* ============================================================
   4. CURL & VECTOR FIELD LAB
   ============================================================ */
export function initCurlLab() {
  const canvas = document.getElementById("curl-canvas");
  const modeSelect = document.getElementById("curl-mode-select");
  const vecOut = document.getElementById("curl-vec");
  const curlOut = document.getElementById("curl-val");
  const divOut = document.getElementById("div-val");

  const fields = {
    vortex: { fn: (x, y) => [-y, x], curl: () => 2, div: () => 0 },
    source: { fn: (x, y) => [x, y], curl: () => 0, div: () => 2 },
    shear: { fn: (x, y) => [y, 0.2 * x], curl: () => -0.8, div: () => 0 },
    swirl: { fn: (x, y) => [-0.3 * x - y, x - 0.3 * y], curl: () => 2, div: () => -0.6 }
  };

  const domain = 2.4;
  const particles = Array.from({ length: 110 }, () => ({
    x: (Math.random() * 2 - 1) * domain,
    y: (Math.random() * 2 - 1) * domain,
    age: Math.random() * 80
  }));

  let probe = { x: 0.65, y: 0.55, angle: 0 };
  const getDims = bindHiDPICanvas(canvas, () => {});

  canvas.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    probe.x = -domain + ((e.clientX - rect.left) / rect.width) * (2 * domain);
    probe.y = domain - ((e.clientY - rect.top) / rect.height) * (2 * domain);
  });

  function render() {
    const { ctx, width, height } = getDims();
    if (width && height) {
      ctx.fillStyle = "rgba(7, 11, 23, 0.26)";
      ctx.fillRect(0, 0, width, height);

      const toX = (x) => ((x + domain) / (2 * domain)) * width;
      const toY = (y) => ((domain - y) / (2 * domain)) * height;
      const field = fields[modeSelect.value];

      // Subtle axes
      ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.moveTo(width / 2, 0);
      ctx.lineTo(width / 2, height);
      ctx.stroke();

      // Grid arrows
      for (let gx = -1.8; gx <= 1.81; gx += 0.6) {
        for (let gy = -1.8; gy <= 1.81; gy += 0.6) {
          const [fx, fy] = field.fn(gx, gy);
          const mag = Math.hypot(fx, fy) || 1;
          const len = Math.min(18, 9 + mag * 4);
          const sx = toX(gx);
          const sy = toY(gy);
          drawArrow(
            ctx,
            sx,
            sy,
            sx + (fx / mag) * len,
            sy - (fy / mag) * len,
            "rgba(56, 189, 248, 0.36)",
            1.1,
            4
          );
        }
      }

      // Advect particles
      ctx.fillStyle = COLORS.cyan;
      for (const p of particles) {
        const [fx, fy] = field.fn(p.x, p.y);
        p.x += fx * 0.016;
        p.y += fy * 0.016;
        p.age += 1;
        if (Math.abs(p.x) > domain || Math.abs(p.y) > domain || p.age > 110) {
          p.x = (Math.random() * 2 - 1) * domain * 0.9;
          p.y = (Math.random() * 2 - 1) * domain * 0.9;
          p.age = 0;
        }
        ctx.beginPath();
        ctx.arc(toX(p.x), toY(p.y), 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Paddlewheel probe spinning proportional to Curl
      const curlVal = field.curl();
      const divVal = field.div();
      const [pfx, pfy] = field.fn(probe.x, probe.y);
      probe.angle -= curlVal * 0.035;

      const px = toX(probe.x);
      const py = toY(probe.y);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(probe.angle);
      ctx.strokeStyle = COLORS.amber;
      ctx.lineWidth = 2.4;
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18);
        ctx.stroke();
      }
      ctx.fillStyle = COLORS.rose;
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      vecOut.textContent = `(${pfx.toFixed(2)}, ${pfy.toFixed(2)})`;
      curlOut.textContent = curlVal.toFixed(2);
      divOut.textContent = divVal.toFixed(2);
    }
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}

/* ============================================================
   5. VECTORS & ATTENTION GEOMETRY LAB
   ============================================================ */
export function initVectorLab() {
  const canvas = document.getElementById("vec-canvas");
  const qSlider = document.getElementById("vec-q-slider");
  const kSlider = document.getElementById("vec-k-slider");
  const projToggle = document.getElementById("vec-proj-toggle");
  const qVal = document.getElementById("vec-q-val");
  const kVal = document.getElementById("vec-k-val");
  const dotOut = document.getElementById("vec-dot");
  const cosOut = document.getElementById("vec-cos");
  const angleOut = document.getElementById("vec-angle");

  let draw = () => {};
  const getDims = bindHiDPICanvas(canvas, () => draw());

  draw = () => {
    const { ctx, width, height } = getDims();
    if (!width || !height) return;

    const degQ = parseFloat(qSlider.value);
    const degK = parseFloat(kSlider.value);
    const radQ = (degQ * Math.PI) / 180;
    const radK = (degK * Math.PI) / 180;

    qVal.textContent = `${degQ}°`;
    kVal.textContent = `${degK}°`;

    const qLen = 1.65;
    const kLen = 1.45;
    const q = [qLen * Math.cos(radQ), qLen * Math.sin(radQ)];
    const k = [kLen * Math.cos(radK), kLen * Math.sin(radK)];

    const dot = q[0] * k[0] + q[1] * k[1];
    const cos = dot / (qLen * kLen);
    let diffDeg = Math.abs(degQ - degK);
    if (diffDeg > 180) diffDeg = 360 - diffDeg;

    dotOut.textContent = dot.toFixed(2);
    cosOut.textContent = cos.toFixed(3);
    angleOut.textContent = `${diffDeg.toFixed(0)}°`;

    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, width, height);

    const { toX, toY } = drawAxes(ctx, width, height, -2.6, 2.6, -1.7, 1.7);
    const ox = toX(0);
    const oy = toY(0);

    // Unit circle reference
    ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.ellipse(ox, oy, toX(1) - ox, oy - toY(1), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Orthogonal projection of q onto k
    if (projToggle.checked) {
      const scalarProj = dot / (kLen * kLen);
      const proj = [scalarProj * k[0], scalarProj * k[1]];
      ctx.strokeStyle = "rgba(52, 211, 153, 0.7)";
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(toX(q[0]), toY(q[1]));
      ctx.lineTo(toX(proj[0]), toY(proj[1]));
      ctx.stroke();
      ctx.setLineDash([]);

      drawArrow(ctx, ox, oy, toX(proj[0]), toY(proj[1]), COLORS.emerald, 2.4, 7);
    }

    // Query and Key vectors
    drawArrow(ctx, ox, oy, toX(q[0]), toY(q[1]), COLORS.amber, 3, 9);
    drawArrow(ctx, ox, oy, toX(k[0]), toY(k[1]), COLORS.cyan, 3, 9);

    ctx.font = "13px 'JetBrains Mono', monospace";
    ctx.fillStyle = COLORS.amber;
    ctx.fillText("q (Query)", toX(q[0]) + 8, toY(q[1]) - 6);
    ctx.fillStyle = COLORS.cyan;
    ctx.fillText("k (Key)", toX(k[0]) + 8, toY(k[1]) - 6);
    if (projToggle.checked) {
      ctx.fillStyle = COLORS.emerald;
      ctx.fillText("proj_k(q)", 14, 22);
    }
  };

  qSlider.addEventListener("input", draw);
  kSlider.addEventListener("input", draw);
  projToggle.addEventListener("change", draw);
  draw();
}
