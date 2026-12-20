// Ink Portfolio constants, geometry, nib math, and stroke paths

export const INK_COLORS = [
  {
    id: 'blue-black',
    name: 'Blue-Black',
    hex: '#1b2560',
    surface: '#111842',
    surfaceDeep: '#090d26',
    rim: '#4153a8',
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    hex: '#2343c4',
    surface: '#172e91',
    surfaceDeep: '#0b1854',
    rim: '#5978f2',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    hex: '#ff5a36',
    surface: '#c43719',
    surfaceDeep: '#781b07',
    rim: '#ff967d',
  },
  {
    id: 'emerald',
    name: 'Emerald',
    hex: '#1f6f54',
    surface: '#134a37',
    surfaceDeep: '#08291d',
    rim: '#44a886',
  },
];

const INK_STORAGE_KEY = 'pf_ink_color_idx';

export function loadSavedInkIndex() {
  try {
    const raw = localStorage.getItem(INK_STORAGE_KEY);
    if (raw == null) return 0;
    const idx = parseInt(raw, 10);
    if (Number.isInteger(idx) && idx >= 0 && idx < INK_COLORS.length) {
      return idx;
    }
  } catch {
    // ignore storage restrictions
  }
  return 0;
}

export function saveInkIndex(idx) {
  try {
    localStorage.setItem(INK_STORAGE_KEY, String(idx));
  } catch {
    // ignore storage restrictions
  }
}

// Parse "x,y x,y ..." into [[x, y], ...]
function parsePts(str) {
  return str
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [x, y] = pair.split(',').map(Number);
      return [x, y];
    });
}

// Exact hero "portfolio" handwriting strokes (760 x 300 box, baseline y = 200)
export const HERO_WORD_WIDTH = 760;
export const HERO_WORD_HEIGHT = 300;

export const PORTFOLIO_STROKES = {
  main: parsePts(
    '14,212 39,190 60,144 71,116 68,170 63,232 59,282 67,234 73,174 79,144 98,122 122,120 137,142 132,174 108,197 86,193 102,200 130,200 156,178 176,130 158,126 146,154 152,189 176,203 200,189 207,154 198,128 184,124 202,130 224,126 240,114 252,122 266,120 269,150 267,196 284,196 302,166 316,96 322,46 316,108 313,170 319,198 340,202 358,182 376,128 394,64 392,40 378,44 371,86 369,152 366,220 361,280 374,268 381,234 388,205 406,198 426,180 442,130 424,126 412,154 418,189 441,203 464,189 470,154 461,128 448,124 466,130 488,124 506,96 525,58 527,38 515,38 505,68 502,126 502,182 510,200 530,200 548,180 560,148 566,122 564,162 566,196 584,203 603,184 619,130 601,126 589,154 594,189 617,203 640,189 646,154 637,128 624,124 644,130 672,124 700,112'
  ),
  cross: parsePts('296,96 318,92 343,90'),
  dot: parsePts('563,85 566,90 569,95'),
  swoosh: parsePts(
    '700,112 726,140 724,180 706,224 640,248 480,258 300,256 150,250 70,244'
  ),
};

// Line icons in 70 x 60 box (one path per stroke)
export const INK_ICONS = {
  talk: [
    'M20 18 L50 18',
    'M20 27 L40 27',
    'M8 10 Q8 4 14 4 L56 4 Q62 4 62 10 L62 34 Q62 40 56 40 L28 40 L16 52 L18 40 L14 40 Q8 40 8 34 Z',
  ],
  sketch: [
    'M10 50 L14 36 L46 4 L58 16 L26 48 Z',
    'M40 10 L52 22',
    'M34 57 C44 50 54 60 66 52',
  ],
  build: [
    'M10 8 L60 8 L60 42 L10 42 Z',
    'M3 50 L67 50',
    'M26 18 L18 25 L26 32',
    'M44 18 L52 25 L44 32',
    'M38 16 L32 34',
  ],
  launch: [
    'M35 4 C48 14 50 30 44 42 L26 42 C20 30 22 14 35 4 Z',
    'M40 22 A5 5 0 1 1 30 22 A5 5 0 1 1 40 22',
    'M26 34 L16 44 L26 44',
    'M44 34 L54 44 L44 44',
    'M30 48 L28 56',
    'M35 48 L35 58',
    'M40 48 L42 56',
  ],
  degree: [
    'M6 24 L35 10 L64 24 L35 38 Z',
    'M18 30 L18 44 Q35 54 52 44 L52 30',
    'M60 26 L60 42',
  ],
  award: [
    'M35 6 A16 16 0 1 1 34.99 6',
    'M26 36 L22 56 L35 48 L48 56 L44 36',
    'M30 22 L34 26 L42 17',
  ],
  article: [
    'M14 6 L46 6 L56 16 L56 54 L14 54 Z',
    'M46 6 L46 16 L56 16',
    'M22 26 L48 26',
    'M22 35 L48 35',
    'M22 44 L38 44',
  ],
  quote: [
    'M24 14 C14 20 12 30 12 38 A7 7 0 1 0 26 38 C26 33 22 30 18 31',
    'M50 14 C40 20 38 30 38 38 A7 7 0 1 0 52 38 C52 33 48 30 44 31',
  ],
};

// Catmull-Rom spline sampler (~stepPx resolution) with turn-weighted time cost
export function sampleCatmullRom(points, stepPx = 1.2) {
  if (!points || points.length < 2) return [];
  const raw = [];
  const n = points.length;
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(n - 1, i + 2)];
    const dist = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const steps = Math.max(4, Math.ceil(dist / stepPx));
    for (let s = 0; s < steps; s += 1) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      raw.push([x, y]);
    }
  }
  raw.push(points[n - 1]);

  // Smoothly assign cumulative turn-weighted costs so curves glide naturally without stalling
  const samples = [{ x: raw[0][0], y: raw[0][1], cost: 0, len: 0 }];
  let totalCost = 0;
  let totalLen = 0;
  let smoothTurn = 0;

  for (let i = 1; i < raw.length; i += 1) {
    const prev = samples[samples.length - 1];
    const dx = raw[i][0] - prev.x;
    const dy = raw[i][1] - prev.y;
    const segLen = Math.hypot(dx, dy);
    if (segLen < 0.4 && i < raw.length - 1) continue;

    let turn = 0;
    if (samples.length >= 2) {
      const prev2 = samples[samples.length - 2];
      const ax = prev.x - prev2.x;
      const ay = prev.y - prev2.y;
      const aLen = Math.hypot(ax, ay);
      if (aLen > 0.001 && segLen > 0.001) {
        const dot = Math.max(-1, Math.min(1, (ax * dx + ay * dy) / (aLen * segLen)));
        turn = Math.acos(dot) / Math.PI; // 0 = straight, 1 = hairpin
      }
    }

    // Gentle low-pass filter on turn so tight loops never freeze then surge
    smoothTurn += (turn - smoothTurn) * 0.25;
    totalLen += segLen;
    totalCost += segLen * (1 + smoothTurn * 1.8);
    samples.push({ x: raw[i][0], y: raw[i][1], cost: totalCost, len: totalLen });
  }

  return samples;
}

// Compute stroke point at normalized progress [0..1] weighted by time cost
export function getSampleAtProgress(samples, progress) {
  if (!samples || samples.length === 0) return { x: 0, y: 0, idx: 0 };
  const clamped = Math.max(0, Math.min(1, progress));
  const totalCost = samples[samples.length - 1].cost;
  if (totalCost <= 0 || clamped <= 0) {
    return { x: samples[0].x, y: samples[0].y, idx: 0 };
  }
  if (clamped >= 1) {
    const last = samples[samples.length - 1];
    return { x: last.x, y: last.y, idx: samples.length - 1 };
  }
  const target = clamped * totalCost;
  let lo = 0;
  let hi = samples.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].cost < target) lo = mid;
    else hi = mid;
  }
  const a = samples[lo];
  const b = samples[hi];
  const span = Math.max(0.0001, b.cost - a.cost);
  const f = (target - a.cost) / span;
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    idx: lo,
  };
}

// Incremental italic-nib stroke renderer: draws only new segments [fromIdx -> targetCost]
// so intro animations run effortlessly at 60-120fps without full-canvas redraw stutter.
export function drawItalicNibRange(
  ctx,
  samples,
  fromIdx,
  progress,
  color,
  nibWidth = 13,
  options = {}
) {
  if (!samples || samples.length < 2 || progress <= 0) return fromIdx;
  const { pools = true, minLine = 1.6 } = options;
  const angle = -Math.PI / 4; // -45 degrees italic nib
  const nx = Math.cos(angle) * (nibWidth / 2);
  const ny = Math.sin(angle) * (nibWidth / 2);

  const clamped = Math.max(0, Math.min(1, progress));
  const totalCost = samples[samples.length - 1].cost;
  const targetCost = clamped * totalCost;

  let endIdx = Math.max(0, fromIdx);
  while (endIdx < samples.length - 1 && samples[endIdx + 1].cost <= targetCost) {
    endIdx += 1;
  }

  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Starting ink pool blob drawn once at the start of the stroke
  if (pools && fromIdx === 0) {
    ctx.beginPath();
    ctx.arc(samples[0].x, samples[0].y, nibWidth * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }

  // Only draw quads added since last frame
  if (endIdx > fromIdx) {
    ctx.lineWidth = 0.7;
    for (let i = Math.max(0, fromIdx); i < endIdx; i += 1) {
      const a = samples[i];
      const b = samples[i + 1];
      ctx.beginPath();
      ctx.moveTo(a.x + nx, a.y + ny);
      ctx.lineTo(b.x + nx, b.y + ny);
      ctx.lineTo(b.x - nx, b.y - ny);
      ctx.lineTo(a.x - nx, a.y - ny);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Matching safety hairline across newly drawn range
    ctx.lineWidth = minLine;
    ctx.beginPath();
    const startH = Math.max(0, fromIdx);
    ctx.moveTo(samples[startH].x, samples[startH].y);
    for (let i = startH + 1; i <= endIdx; i += 1) {
      ctx.lineTo(samples[i].x, samples[i].y);
    }
    ctx.stroke();
  }

  // Ending ink pool blob once stroke completes
  if (pools && clamped >= 0.999) {
    const last = samples[samples.length - 1];
    ctx.beginPath();
    ctx.arc(last.x, last.y, nibWidth * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  return endIdx;
}

// Draw an italic fountain-pen nib stroke (full stroke pass for resize/reduced-motion/skip)
export function drawItalicNibStroke(
  ctx,
  samples,
  progress,
  color,
  nibWidth = 13,
  options = {}
) {
  if (!samples || samples.length < 2 || progress <= 0) return;
  const { pools = true, minLine = 1.6 } = options;
  const angle = -Math.PI / 4; // -45 degrees italic nib
  const nx = Math.cos(angle) * (nibWidth / 2);
  const ny = Math.sin(angle) * (nibWidth / 2);

  const clamped = Math.max(0, Math.min(1, progress));
  const totalCost = samples[samples.length - 1].cost;
  const targetCost = clamped * totalCost;

  let endIdx = 0;
  while (endIdx < samples.length - 1 && samples[endIdx + 1].cost <= targetCost) {
    endIdx += 1;
  }

  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Draw each quad with fill + 0.6px matching stroke so curves never show winding holes or AA seams
  ctx.lineWidth = 0.65;
  for (let i = 0; i < endIdx; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    ctx.beginPath();
    ctx.moveTo(a.x + nx, a.y + ny);
    ctx.lineTo(b.x + nx, b.y + ny);
    ctx.lineTo(b.x - nx, b.y - ny);
    ctx.lineTo(a.x - nx, a.y - ny);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Partial final segment for silky sub-frame animation
  let tipX = samples[endIdx].x;
  let tipY = samples[endIdx].y;
  if (endIdx < samples.length - 1 && clamped < 1) {
    const a = samples[endIdx];
    const b = samples[endIdx + 1];
    const f = (targetCost - a.cost) / Math.max(0.0001, b.cost - a.cost);
    tipX = a.x + (b.x - a.x) * f;
    tipY = a.y + (b.y - a.y) * f;
    ctx.beginPath();
    ctx.moveTo(a.x + nx, a.y + ny);
    ctx.lineTo(tipX + nx, tipY + ny);
    ctx.lineTo(tipX - nx, tipY - ny);
    ctx.lineTo(a.x - nx, a.y - ny);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Safety hairline so thin strokes aligned with nib angle never vanish
  ctx.lineWidth = minLine;
  ctx.beginPath();
  ctx.moveTo(samples[0].x, samples[0].y);
  for (let i = 1; i <= endIdx; i += 1) {
    ctx.lineTo(samples[i].x, samples[i].y);
  }
  if (endIdx < samples.length - 1 && clamped < 1) {
    ctx.lineTo(tipX, tipY);
  }
  ctx.stroke();

  // Start & end ink pooling blobs
  if (pools) {
    const startR = nibWidth * 0.32;
    ctx.beginPath();
    ctx.arc(samples[0].x, samples[0].y, startR, 0, Math.PI * 2);
    ctx.fill();
    if (clamped >= 0.995) {
      const endR = nibWidth * 0.22;
      const last = samples[samples.length - 1];
      ctx.beginPath();
      ctx.arc(last.x, last.y, endR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

// Single short nib segment (used for live hero doodle canvas)
export function drawNibDab(ctx, a, b, color, nibWidth = 8) {
  const angle = -Math.PI / 4;
  const nx = Math.cos(angle) * (nibWidth / 2);
  const ny = Math.sin(angle) * (nibWidth / 2);
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(a.x + nx, a.y + ny);
  ctx.lineTo(b.x + nx, b.y + ny);
  ctx.lineTo(b.x - nx, b.y - ny);
  ctx.lineTo(a.x - nx, a.y - ny);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.restore();
}

// Precompute SVG smooth path (Catmull-Rom -> cubic Bezier)
export function smoothPathD(points) {
  if (!points || points.length < 2) return '';
  if (points.length === 2) {
    return `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)} L ${points[1][0].toFixed(1)} ${points[1][1].toFixed(1)}`;
  }
  let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

// Build a wobbly overlapping circle path around a box (1.12 revolutions, ±4% wobble)
export function buildWobblyCircleD(cx, cy, rx, ry, seed = 1) {
  const pts = [];
  const totalAngle = Math.PI * 2 * 1.12;
  const startAngle = -Math.PI * 0.65;
  const steps = 28;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const a = startAngle + t * totalAngle;
    const wobble =
      1 +
      Math.sin(a * 3 + seed * 1.7) * 0.032 +
      Math.cos(a * 5 - seed * 0.9) * 0.018 +
      (t > 0.88 ? (t - 0.88) * 0.25 : 0);
    pts.push([cx + Math.cos(a) * rx * wobble, cy + Math.sin(a) * ry * wobble]);
  }
  return smoothPathD(pts);
}

// Build a small heart SVG path centered near (cx, cy)
export function buildHeartD(cx, cy, size = 18) {
  const s = size / 24;
  const ox = cx;
  const oy = cy + 2 * s;
  return [
    `M ${ox.toFixed(1)} ${(oy + 10 * s).toFixed(1)}`,
    `C ${(ox - 16 * s).toFixed(1)} ${(oy - 1 * s).toFixed(1)}, ${(ox - 14 * s).toFixed(1)} ${(oy - 14 * s).toFixed(1)}, ${ox.toFixed(1)} ${(oy - 5 * s).toFixed(1)}`,
    `C ${(ox + 14 * s).toFixed(1)} ${(oy - 14 * s).toFixed(1)}, ${(ox + 16 * s).toFixed(1)} ${(oy - 1 * s).toFixed(1)}, ${ox.toFixed(1)} ${(oy + 10 * s).toFixed(1)}`,
  ].join(' ');
}

// Build a loose hand-drawn connecting thread with gentle sway + mid loop-de-loop on long spans
export function buildThreadD(fromX, fromY, toX, toY, pageWidth, seed = 1) {
  const dy = toY - fromY;
  const dx = toX - fromX;
  const dist = Math.hypot(dx, dy);
  const margin = Math.max(24, Math.min(72, pageWidth * 0.06));
  const clampX = (x) => Math.max(margin, Math.min(pageWidth - margin, x));

  if (dist < 110) {
    const midX = clampX((fromX + toX) / 2 + Math.sin(seed * 2.1) * 18);
    const midY = (fromY + toY) / 2;
    return smoothPathD([
      [fromX, fromY],
      [midX, midY],
      [toX, toY],
    ]);
  }

  const pts = [[fromX, fromY]];
  const segments = Math.max(3, Math.min(7, Math.round(Math.abs(dy) / 145) + 1));
  const swayAmp = Math.min(68, Math.max(24, pageWidth * 0.052));
  const sign = seed % 2 === 0 ? 1 : -1;
  const loopSeg = dy > 160 ? Math.floor(segments / 2) : -1;

  for (let i = 1; i < segments; i += 1) {
    const t = i / segments;
    const baseX = fromX + dx * t;
    const baseY = fromY + dy * t;
    const sway = Math.sin(t * Math.PI * 1.65 + seed) * swayAmp * sign;
    const px = clampX(baseX + sway);
    if (i === loopSeg && pageWidth > 420) {
      // Delicate hand-drawn loop-de-loop in the middle of long threads
      const r = Math.min(20, Math.max(12, Math.abs(dy) * 0.045));
      pts.push([clampX(px - r * 0.9), baseY - r * 0.8]);
      pts.push([clampX(px + r * 1.35), baseY - r * 0.15]);
      pts.push([clampX(px + r * 0.1), baseY + r * 1.05]);
      pts.push([clampX(px - r * 1.1), baseY - r * 0.25]);
      pts.push([clampX(px + r * 0.3), baseY + r * 1.35]);
    } else {
      pts.push([px, baseY]);
    }
  }

  // Approach destination slightly from the left for natural reading entry
  if (dy > 40 && toX > margin + 28) {
    pts.push([clampX(toX - 30), toY - 14]);
  }
  pts.push([toX, toY]);
  return smoothPathD(pts);
}

// Parse & transform a 70x60 icon path into document coordinates
export function scaleIconPath(d, originX, originY, width = 140, height = 120) {
  const sx = width / 70;
  const sy = height / 60;
  return d.replace(
    /([MLQCZAS])\s*([^MLQCZAS]*)/gi,
    (_, cmd, args) => {
      const upper = cmd.toUpperCase();
      if (upper === 'Z') return 'Z';
      const nums = args
        .trim()
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number);
      if (upper === 'A') {
        const out = [];
        for (let i = 0; i < nums.length; i += 7) {
          out.push(
            (nums[i] * sx).toFixed(1),
            (nums[i + 1] * sy).toFixed(1),
            nums[i + 2],
            nums[i + 3],
            nums[i + 4],
            (originX + nums[i + 5] * sx).toFixed(1),
            (originY + nums[i + 6] * sy).toFixed(1)
          );
        }
        return `${upper} ${out.join(' ')}`;
      }
      const out = [];
      for (let i = 0; i < nums.length; i += 2) {
        out.push(
          (originX + nums[i] * sx).toFixed(1),
          (originY + nums[i + 1] * sy).toFixed(1)
        );
      }
      return `${upper} ${out.join(' ')}`;
    }
  );
}

// Split a heading title into first + italicized word (for Instrument Serif hero headline)
export function splitHeadlineItalic(text = '') {
  const clean = String(text || '').trim();
  if (!clean) return { before: '', italic: '', after: '' };
  const words = clean.split(/\s+/);
  if (words.length === 1) return { before: '', italic: words[0], after: '' };
  // Italicize the last significant word (or second-to-last if last is tiny punctuation)
  const idx = words.length - 1;
  return {
    before: words.slice(0, idx).join(' '),
    italic: words[idx],
    after: '',
  };
}

// Extract clean first name for handwritten greeting ("hi, i'm bhagwan")
export function getFirstName(fullName = '') {
  const first = String(fullName || 'bhagwan').trim().split(/\s+/)[0] || 'bhagwan';
  return first.toLowerCase();
}

export function getDisplayFirstName(fullName = '') {
  const first = String(fullName || 'Bhagwan').trim().split(/\s+/)[0] || 'Bhagwan';
  return first;
}
