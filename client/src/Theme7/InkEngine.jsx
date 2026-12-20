// eslint-disable-next-line no-unused-vars
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  HERO_WORD_HEIGHT,
  HERO_WORD_WIDTH,
  INK_COLORS,
  INK_ICONS,
  PORTFOLIO_STROKES,
  buildHeartD,
  buildThreadD,
  buildWobblyCircleD,
  drawItalicNibRange,
  drawItalicNibStroke,
  sampleCatmullRom,
  scaleIconPath,
  smoothPathD,
} from './inkData';
import {
  BOTTLE_MOUTH_CX,
  BOTTLE_MOUTH_CY,
  BOTTLE_VIEW_H,
  BOTTLE_VIEW_W,
  FountainPenProp,
  PEN_BASE_ANGLE,
  PEN_TIP_X,
  PEN_TIP_Y,
  PEN_VIEW_H,
  PEN_VIEW_W,
} from './InkProps';
import { useInk } from './InkContext';

const SVG_NS = 'http://www.w3.org/2000/svg';

// Measure character lines for cursive looping "write" motion
function measureWriteLines(el, pageRect) {
  const spans = Array.from(el.querySelectorAll('.ink-char')).filter(
    (s) => !s.classList.contains('ink-char-space')
  );
  if (spans.length === 0) return [];

  const items = spans.map((elSpan) => {
    const r = elSpan.getBoundingClientRect();
    return {
      el: elSpan,
      left: r.left - pageRect.left,
      right: r.right - pageRect.left,
      top: r.top - pageRect.top,
      bottom: r.bottom - pageRect.top,
      cx: r.left - pageRect.left + r.width / 2,
      cy: r.top - pageRect.top + r.height / 2,
      height: Math.max(18, r.height),
    };
  });

  const lines = [];
  items.forEach((item) => {
    let line = lines.find((l) => Math.abs(l.cy - item.cy) < item.height * 0.6);
    if (!line) {
      line = {
        left: item.left,
        right: item.right,
        cy: item.cy,
        height: item.height,
        chars: [],
      };
      lines.push(line);
    }
    line.chars.push(item);
    line.left = Math.min(line.left, item.left);
    line.right = Math.max(line.right, item.right);
    line.height = Math.max(line.height, item.height);
  });

  lines.sort((a, b) => a.cy - b.cy);
  lines.forEach((l) => {
    l.width = Math.max(12, l.right - l.left);
    l.chars.sort((a, b) => a.cx - b.cx);
  });
  return lines;
}

function getWriteLoopPoint(line, progress) {
  const d = Math.max(0, Math.min(1, progress)) * line.width;
  const r = line.height * 0.13;
  const theta = r > 0 ? d / (1.15 * r) : 0;
  return {
    x: line.left + d - 0.45 * r * Math.sin(theta),
    y: line.cy + r * Math.cos(theta) - 0.3 * r,
  };
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function createInkPath(svg, d, width = 2.6, color = '#1b2560') {
  const p = document.createElementNS(SVG_NS, 'path');
  p.setAttribute('d', d);
  p.setAttribute('fill', 'none');
  p.setAttribute('stroke', color);
  p.setAttribute('stroke-width', String(width));
  p.setAttribute('stroke-linecap', 'round');
  p.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(p);
  let len = 0;
  try {
    len = p.getTotalLength();
  } catch {
    len = 0;
  }
  p.style.strokeDasharray = `${len} ${len + 2}`;
  p.style.strokeDashoffset = `${len}`;
  return { el: p, length: len };
}

function getSvgTip(pathInfo, progress) {
  if (!pathInfo || pathInfo.length <= 0) return { x: 0, y: 0 };
  const clamped = Math.max(0, Math.min(1, progress));
  try {
    const pt = pathInfo.el.getPointAtLength(clamped * pathInfo.length);
    return { x: pt.x, y: pt.y };
  } catch {
    return { x: 0, y: 0 };
  }
}

const InkEngine = () => {
  const {
    pageRef,
    heroCanvasRef,
    heroGreetingRef,
    bottleRef,
    sealRef,
    heroPointerRef,
    inkHex,
    inkIndex,
    advanceInkColor,
    setIsDipping,
    dipRequestCount,
    introDone,
    finishIntro,
    reducedMotion,
    setSealStamped,
    rebuildTick,
    portfolioData,
  } = useInk();

  const svgRef = useRef(null);
  const penElRef = useRef(null);
  const [drops, setDrops] = useState([]);

  // Keep live refs for animation loop without restarting rAF on every React state change
  const inkHexRef = useRef(inkHex);
  const inkIndexRef = useRef(inkIndex);
  const introDoneRef = useRef(introDone);
  const reducedRef = useRef(reducedMotion);
  const introWordColorRef = useRef(inkHex);
  const piecesRef = useRef([]);
  const virtualPosRef = useRef(0);
  const lastPieceEndRef = useRef({ x: 0, y: 0 });
  const swooshEndViewportRef = useRef(null);
  const sealedRef = useRef(false);
  const penStateRef = useRef({
    x: -300,
    y: -300,
    vx: 0,
    lift: 1,
    initialized: false,
  });
  const introStateRef = useRef({
    started: false,
    finished: false,
    startTime: 0,
    greetLines: [],
    samples: null,
    heroDpr: 1,
    drawn: { main: -1, cross: -1, dot: -1, swoosh: -1, w: 0, h: 0, color: '' },
  });
  const dipAnimRef = useRef({
    active: false,
    startTime: 0,
    colorChanged: false,
    dropSpawned: false,
    savedX: 0,
    savedY: 0,
  });
  const lastDipHandledRef = useRef(0);

  useEffect(() => {
    inkHexRef.current = inkHex;
    inkIndexRef.current = inkIndex;
  }, [inkHex, inkIndex]);

  useEffect(() => {
    introDoneRef.current = introDone;
  }, [introDone]);

  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);

  // Pre-sample the "portfolio" cursive strokes once
  useEffect(() => {
    introStateRef.current.samples = {
      main: sampleCatmullRom(PORTFOLIO_STROKES.main, 1.5),
      cross: sampleCatmullRom(PORTFOLIO_STROKES.cross, 1.4),
      dot: sampleCatmullRom(PORTFOLIO_STROKES.dot, 0.9),
      swoosh: sampleCatmullRom(PORTFOLIO_STROKES.swoosh, 1.6),
    };
  }, []);

  // Incremental hero word renderer (only draws newly added segments per frame for locked 60fps+)
  const renderHeroWordIncremental = useCallback((progressObj, colorHex) => {
    const canvas = heroCanvasRef.current;
    const samples = introStateRef.current.samples;
    if (!canvas || !samples) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return null;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    const drawn = introStateRef.current.drawn;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const needsReset =
      canvas.width !== targetW ||
      canvas.height !== targetH ||
      drawn.w !== targetW ||
      drawn.h !== targetH ||
      drawn.color !== colorHex;

    if (needsReset) {
      canvas.width = targetW;
      canvas.height = targetH;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, targetW, targetH);
      drawn.main = -1;
      drawn.cross = -1;
      drawn.dot = -1;
      drawn.swoosh = -1;
      drawn.w = targetW;
      drawn.h = targetH;
      drawn.color = colorHex;
    }

    const sx = targetW / HERO_WORD_WIDTH;
    const sy = targetH / HERO_WORD_HEIGHT;
    ctx.setTransform(sx, 0, 0, sy, 0, 0);

    let tip = null;
    if (progressObj.main > 0) {
      const next = drawItalicNibRange(ctx, samples.main, Math.max(0, drawn.main), progressObj.main, colorHex, 13, {
        pools: true,
        minLine: 2.2,
      });
      if (drawn.main < 0) drawn.main = next;
      else drawn.main = Math.max(drawn.main, next);
      tip = samples.main[Math.min(samples.main.length - 1, Math.max(0, next))];
    }
    if (progressObj.cross > 0) {
      const next = drawItalicNibRange(ctx, samples.cross, Math.max(0, drawn.cross), progressObj.cross, colorHex, 11, {
        pools: true,
        minLine: 2.0,
      });
      drawn.cross = drawn.cross < 0 ? next : Math.max(drawn.cross, next);
      tip = samples.cross[Math.min(samples.cross.length - 1, Math.max(0, next))];
    }
    if (progressObj.dot > 0) {
      const next = drawItalicNibRange(ctx, samples.dot, Math.max(0, drawn.dot), progressObj.dot, colorHex, 9.5, {
        pools: false,
        minLine: 1.8,
      });
      drawn.dot = drawn.dot < 0 ? next : Math.max(drawn.dot, next);
      tip = samples.dot[Math.min(samples.dot.length - 1, Math.max(0, next))];
    }
    if (progressObj.swoosh > 0) {
      const next = drawItalicNibRange(ctx, samples.swoosh, Math.max(0, drawn.swoosh), progressObj.swoosh, colorHex, 5.2, {
        pools: false,
        minLine: 1.8,
      });
      drawn.swoosh = drawn.swoosh < 0 ? next : Math.max(drawn.swoosh, next);
      tip = samples.swoosh[Math.min(samples.swoosh.length - 1, Math.max(0, next))];
    }
    return tip;
  }, [heroCanvasRef]);

  // Helper to paint full hero word canvas cleanly (skip / resize / reduced-motion / end)
  const renderHeroWord = useCallback((progressObj, colorHex) => {
    const canvas = heroCanvasRef.current;
    const samples = introStateRef.current.samples;
    if (!canvas || !samples) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sx = canvas.width / HERO_WORD_WIDTH;
    const sy = canvas.height / HERO_WORD_HEIGHT;
    ctx.setTransform(sx, 0, 0, sy, 0, 0);

    if (progressObj.main > 0) {
      drawItalicNibStroke(ctx, samples.main, progressObj.main, colorHex, 13, {
        pools: true,
        minLine: 2.2,
      });
    }
    if (progressObj.cross > 0) {
      drawItalicNibStroke(ctx, samples.cross, progressObj.cross, colorHex, 11, {
        pools: true,
        minLine: 2.0,
      });
    }
    if (progressObj.dot > 0) {
      drawItalicNibStroke(ctx, samples.dot, progressObj.dot, colorHex, 9.5, {
        pools: false,
        minLine: 1.8,
      });
    }
    if (progressObj.swoosh > 0) {
      drawItalicNibStroke(ctx, samples.swoosh, progressObj.swoosh, colorHex, 5.2, {
        pools: false,
        minLine: 1.8,
      });
    }
    introStateRef.current.drawn = {
      main: progressObj.main >= 1 ? samples.main.length - 1 : -1,
      cross: progressObj.cross >= 1 ? samples.cross.length - 1 : -1,
      dot: progressObj.dot >= 1 ? samples.dot.length - 1 : -1,
      swoosh: progressObj.swoosh >= 1 ? samples.swoosh.length - 1 : -1,
      w: targetW,
      h: targetH,
      color: colorHex,
    };
  }, [heroCanvasRef]);

  // Show all greeting chars immediately (used for skip / reduced motion / post-intro resize)
  const revealAllGreetingChars = useCallback((colorHex) => {
    const gEl = heroGreetingRef.current;
    if (!gEl) return;
    const chars = gEl.querySelectorAll('.ink-char');
    chars.forEach((c) => {
      c.classList.add('is-inked');
      if (colorHex) c.style.color = colorHex;
    });
  }, [heroGreetingRef]);

  // Build full-document SVG scroll pieces from measured DOM positions
  const rebuildScrollPieces = useRef(() => {});
  rebuildScrollPieces.current = () => {
    const pageEl = pageRef.current;
    const svg = svgRef.current;
    if (!pageEl || !svg) return;

    const prevColors = new Map();
    const prevProgress = new Map();
    piecesRef.current.forEach((p) => {
      if (p.key) {
        if (p.color) prevColors.set(p.key, p.color);
        prevProgress.set(p.key, p.progress || 0);
      }
    });

    // Clear previous SVG nodes
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const pageRect = pageEl.getBoundingClientRect();
    const docWidth = pageEl.scrollWidth || pageRect.width || window.innerWidth;
    const docHeight = Math.max(pageEl.scrollHeight, document.documentElement.scrollHeight);
    svg.setAttribute('viewBox', `0 0 ${docWidth} ${docHeight}`);
    svg.setAttribute('width', String(docWidth));
    svg.setAttribute('height', String(docHeight));
    svg.style.height = `${docHeight}px`;

    // Start cursor from the end of hero "portfolio" swoosh
    const canvasEl = heroCanvasRef.current;
    let cursorX = docWidth * 0.14;
    let cursorY = window.innerHeight * 0.56;
    if (canvasEl) {
      const cRect = canvasEl.getBoundingClientRect();
      cursorX = cRect.left - pageRect.left + (70 / HERO_WORD_WIDTH) * cRect.width;
      cursorY = cRect.top - pageRect.top + (244 / HERO_WORD_HEIGHT) * cRect.height;
      swooshEndViewportRef.current = {
        x: cRect.left + (70 / HERO_WORD_WIDTH) * cRect.width,
        y: cRect.top + (244 / HERO_WORD_HEIGHT) * cRect.height,
      };
    }

    const pieces = [];
    let threadSeed = 1;
    let lastHeadingEnd = { x: cursorX, y: cursorY };

    const pushMove = (toX, toY, key) => {
      const len = Math.max(4, Math.hypot(toX - cursorX, toY - cursorY));
      pieces.push({
        key,
        type: 'move',
        fromX: cursorX,
        fromY: cursorY,
        toX,
        toY,
        startY: Math.min(cursorY, toY),
        downward: Math.max(0, toY - cursorY),
        length: len,
        budget: Math.min(12, len * 0.06),
        progress: prevProgress.get(key) || 0,
        color: null,
      });
      cursorX = toX;
      cursorY = toY;
    };

    const pushInk = (d, width, isThread, key, extra = {}) => {
      const initialColor = prevColors.get(key) || inkHexRef.current;
      const info = createInkPath(svg, d, width, initialColor);
      if (info.length <= 0.5) {
        info.el.remove();
        return null;
      }
      const startPt = info.el.getPointAtLength(0);
      const endPt = info.el.getPointAtLength(info.length);
      const downward = Math.max(0, endPt.y - startPt.y);
      const mostlyDown = isThread && downward > info.length * 0.42;
      const budget = mostlyDown
        ? downward * 0.72 + 10
        : info.length * 0.08 + downward * 0.6;
      const piece = {
        key,
        type: isThread ? 'thread' : 'ink',
        pathInfo: info,
        startY: startPt.y,
        endY: endPt.y,
        downward,
        length: info.length,
        budget: Math.max(6, budget),
        progress: prevProgress.get(key) || 0,
        color: prevColors.get(key) || null,
        ...extra,
      };
      pieces.push(piece);
      cursorX = endPt.x;
      cursorY = endPt.y;
      return piece;
    };

    const pushThreadTo = (toX, toY, key) => {
      if (Math.hypot(toX - cursorX, toY - cursorY) < 18) {
        pushMove(toX, toY, `${key}-mv`);
        return;
      }
      // Route long section threads gracefully through the left/right notebook margins
      // so body paragraphs and cards remain crisp and unobstructed
      const dy = toY - cursorY;
      let d;
      if (docWidth > 680 && dy > 160) {
        const useLeft = toX < docWidth * 0.45;
        const marginX = useLeft
          ? Math.max(42, Math.min(115, docWidth * 0.075))
          : Math.min(docWidth - 42, Math.max(docWidth - 115, docWidth * 0.925));
        const loopY = cursorY + dy * 0.52;
        const r = Math.min(18, Math.max(12, dy * 0.04));
        const pts = [
          [cursorX, cursorY],
          [useLeft ? Math.min(cursorX - 24, marginX + 60) : Math.max(cursorX + 24, marginX - 60), cursorY + 75],
          [marginX, cursorY + dy * 0.3],
          [marginX + (useLeft ? -r * 0.8 : r * 0.8), loopY - r * 0.7],
          [marginX + (useLeft ? r * 1.2 : -r * 1.2), loopY],
          [marginX, loopY + r * 0.95],
          [marginX + (useLeft ? 34 : -34), cursorY + dy * 0.8],
          [Math.max(24, Math.min(docWidth - 24, toX - 30)), toY - 12],
          [toX, toY],
        ];
        d = smoothPathD(pts);
      } else {
        d = buildThreadD(cursorX, cursorY, toX, toY, docWidth, threadSeed);
      }
      threadSeed += 1;
      pushInk(d, 2.35, true, key);
    };

    // Query all ink landmarks in exact DOM order
    const landmarks = Array.from(
      pageEl.querySelectorAll('[data-ink-piece]')
    ).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 || r.height > 0;
    });

    landmarks.forEach((el, idx) => {
      const kind = el.getAttribute('data-ink-piece');
      const pid = el.getAttribute('data-ink-id') || `${kind}-${idx}`;

      if (kind === 'heading') {
        const lines = measureWriteLines(el, pageRect);
        if (lines.length === 0) return;
        const firstLine = lines[0];
        const entryX = Math.max(20, firstLine.left - 8);
        const entryY = firstLine.cy;

        // Thread connects from previous piece to just before the heading
        pushThreadTo(entryX, entryY, `thread-${pid}`);

        const fadeGroupKey = el.getAttribute('data-ink-fade-group');
        const fadeEls = fadeGroupKey
          ? Array.from(pageEl.querySelectorAll(`[data-ink-fade-target="${fadeGroupKey}"]`))
          : [];

        lines.forEach((line, lIdx) => {
          if (lIdx > 0) {
            pushMove(line.left, line.cy, `mv-${pid}-${lIdx}`);
          }
          const key = `write-${pid}-${lIdx}`;
          const savedCol = prevColors.get(key) || null;
          const writePiece = {
            key,
            type: 'write',
            line,
            startY: line.cy,
            downward: 0,
            length: line.width,
            budget: Math.max(18, line.width * 0.17),
            progress: prevProgress.get(key) || 0,
            color: savedCol,
            fadeEls: lIdx === 0 ? fadeEls : [],
            isLastLineOfHeading: lIdx === lines.length - 1,
          };
          pieces.push(writePiece);
          cursorX = line.right;
          cursorY = line.cy;
          lastHeadingEnd = { x: line.right, y: line.cy };
        });

        // Optional hand-drawn underline beneath heading
        if (el.getAttribute('data-ink-underline') === 'true') {
          const last = lines[lines.length - 1];
          const ulY = last.cy + last.height * 0.56;
          const ulLeft = last.left;
          const ulRight = Math.min(docWidth - 24, last.right + 12);
          const midX = (ulLeft + ulRight) / 2;
          pushMove(ulLeft, ulY, `mv-ul-${pid}`);
          const d = smoothPathD([
            [ulLeft, ulY + 2],
            [midX - (ulRight - ulLeft) * 0.18, ulY - 2],
            [midX + (ulRight - ulLeft) * 0.18, ulY + 2.5],
            [ulRight, ulY - 1.5],
          ]);
          pushInk(d, 2.7, false, `ul-${pid}`);
        }
      } else if (kind === 'circle') {
        const r = el.getBoundingClientRect();
        const cx = r.left - pageRect.left + r.width / 2;
        const cy = r.top - pageRect.top + r.height / 2;
        const rx = Math.max(28, r.width * 0.62);
        const ry = Math.max(28, r.height * 0.62);
        const d = buildWobblyCircleD(cx, cy, rx, ry, idx + 1);
        const startX = cx + Math.cos(-Math.PI * 0.65) * rx;
        const startY = cy + Math.sin(-Math.PI * 0.65) * ry;
        pushThreadTo(startX, startY, `thread-${pid}`);
        pushInk(d, 2.6, false, `circle-${pid}`);
      } else if (kind === 'icon') {
        const iconName = el.getAttribute('data-ink-icon') || 'build';
        const rawStrokes = INK_ICONS[iconName] || INK_ICONS.build;
        const r = el.getBoundingClientRect();
        const ox = r.left - pageRect.left;
        const oy = r.top - pageRect.top;
        const w = Math.max(70, r.width || 140);
        const h = Math.max(60, r.height || 120);

        rawStrokes.forEach((rawD, sIdx) => {
          const scaledD = scaleIconPath(rawD, ox, oy, w, h);
          const tempPath = document.createElementNS(SVG_NS, 'path');
          tempPath.setAttribute('d', scaledD);
          let st = { x: ox, y: oy };
          try {
            st = tempPath.getPointAtLength(0);
          } catch {
            // fallback
          }
          pushMove(st.x, st.y, `mv-${pid}-${sIdx}`);
          pushInk(scaledD, 2.5, false, `icon-${pid}-${sIdx}`);
        });
      } else if (kind === 'tick') {
        const cardEl = el.closest('[data-ink-card]');
        const r = el.getBoundingClientRect();
        const x = r.left - pageRect.left;
        const y = r.top - pageRect.top;
        const tickD = `M ${(x - 2).toFixed(1)} ${(y + 11).toFixed(1)} L ${(x + 6).toFixed(1)} ${(y + 20).toFixed(1)} L ${(x + 21).toFixed(1)} ${(y + 2).toFixed(1)}`;
        pushMove(x - 2, y + 11, `mv-${pid}`);
        pushInk(tickD, 2.9, false, `tick-${pid}`, { cardEl });
      } else if (kind === 'contact-btn') {
        const r = el.getBoundingClientRect();
        const bx = r.left - pageRect.left;
        const by = r.top - pageRect.top;
        const bw = r.width;
        const bh = r.height;
        const bcx = bx + bw / 2;
        const bcy = by + bh / 2;

        // Curvy arrow from right of Contact heading cleanly down to top of the contact button (no upward overshoot)
        const arrowStartX = Math.max(bx + bw * 0.6, Math.min(docWidth - 52, lastHeadingEnd.x + 12));
        const arrowStartY = Math.min(by - 32, lastHeadingEnd.y + 8);
        const arrowEndX = bx + bw * 0.72;
        const arrowEndY = by - 14;
        pushMove(arrowStartX, arrowStartY, `mv-arrow-${pid}`);
        const cpx = Math.min(docWidth - 28, Math.max(arrowStartX, arrowEndX) + 42);
        const cpy = (arrowStartY + arrowEndY) * 0.5;
        const arrowD = `M ${arrowStartX.toFixed(1)} ${arrowStartY.toFixed(1)} Q ${cpx.toFixed(1)} ${cpy.toFixed(1)}, ${arrowEndX.toFixed(1)} ${arrowEndY.toFixed(1)}`;
        pushInk(arrowD, 2.5, false, `arrow-${pid}`);
        // Arrowhead angled gently down-left
        const headD = `M ${(arrowEndX + 10).toFixed(1)} ${(arrowEndY - 6).toFixed(1)} L ${arrowEndX.toFixed(1)} ${arrowEndY.toFixed(1)} L ${(arrowEndX - 1).toFixed(1)} ${(arrowEndY - 11).toFixed(1)}`;
        pushMove(arrowEndX + 10, arrowEndY - 6, `mv-ah-${pid}`);
        pushInk(headD, 2.5, false, `ah-${pid}`);

        // Wobbly circle around the contact button
        const rx = bw / 2 + 18;
        const ry = bh / 2 + 14;
        const cD = buildWobblyCircleD(bcx, bcy, rx, ry, 9.4);
        const cStartX = bcx + Math.cos(-Math.PI * 0.65) * rx;
        const cStartY = bcy + Math.sin(-Math.PI * 0.65) * ry;
        pushMove(cStartX, cStartY, `mv-cbtn-${pid}`);
        pushInk(cD, 2.6, false, `cbtn-${pid}`);

        // Small heart next to the button
        const heartX = Math.min(docWidth - 36, bx + bw + 44);
        const heartY = bcy + 2;
        const hD = buildHeartD(heartX, heartY, 24);
        pushMove(heartX, heartY + 12, `mv-heart-${pid}`);
        pushInk(hD, 2.6, false, `heart-${pid}`, { triggersSeal: true });
      } else if (kind === 'underline-only') {
        const r = el.getBoundingClientRect();
        const ulLeft = r.left - pageRect.left;
        const ulRight = Math.min(docWidth - 28, ulLeft + Math.min(280, r.width));
        const ulY = r.bottom - pageRect.top + 6;
        // Lift cleanly down to the form heading underline so no line crosses the wax seal
        pushMove(ulLeft, ulY, `mv-ul-${pid}`);
        const midX = (ulLeft + ulRight) / 2;
        const d = smoothPathD([
          [ulLeft, ulY + 1],
          [midX - 24, ulY - 2],
          [midX + 24, ulY + 2],
          [ulRight, ulY - 1],
        ]);
        pushInk(d, 2.4, false, `ul-${pid}`);
      }
    });

    // Lay pieces end-to-end on virtual scroll line (Section 07 exact formula)
    let prevEnd = 0;
    pieces.forEach((p) => {
      const vStart = Math.max(prevEnd, p.startY - 60);
      p.vStart = vStart;
      p.vEnd = vStart + p.budget;
      prevEnd = p.vEnd;
    });

    piecesRef.current = pieces;
    lastPieceEndRef.current = { x: cursorX, y: cursorY };

    // If reduced motion, show 100% written immediately
    if (reducedRef.current) {
      pieces.forEach((p) => {
        p.progress = 1;
        if (p.type === 'ink' || p.type === 'thread') {
          p.pathInfo.el.style.strokeDashoffset = '0';
          p.pathInfo.el.setAttribute('stroke', inkHexRef.current);
          if (p.cardEl) p.cardEl.classList.add('is-ticked');
          if (p.triggersSeal) setSealStamped(true);
        } else if (p.type === 'write') {
          p.line.chars.forEach((c) => {
            c.el.classList.add('is-inked');
            c.el.style.color = inkHexRef.current;
          });
          p.fadeEls.forEach((fe) => fe.classList.add('is-revealed'));
        }
      });
    }
  };

  // Trigger rebuild on fonts ready, data change, rebuildTick, and debounced resize
  useEffect(() => {
    let timer = null;
    let cancelled = false;

    const scheduleRebuild = (delay = 120) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!cancelled) {
          rebuildScrollPieces.current();
          if (introDoneRef.current || reducedRef.current) {
            renderHeroWord(
              { main: 1, cross: 1, dot: 1, swoosh: 1 },
              introWordColorRef.current
            );
          }
        }
      }, delay);
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => scheduleRebuild(60));
    } else {
      scheduleRebuild(150);
    }

    const onResize = () => scheduleRebuild(150);
    window.addEventListener('resize', onResize, { passive: true });

    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && pageRef.current) {
      let lastH = pageRef.current.scrollHeight;
      ro = new ResizeObserver(() => {
        const nextH = pageRef.current?.scrollHeight || 0;
        if (Math.abs(nextH - lastH) > 40) {
          lastH = nextH;
          scheduleRebuild(180);
        }
      });
      ro.observe(pageRef.current);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
    };
  }, [portfolioData, rebuildTick, pageRef, renderHeroWord]);

  // Handle ink bottle dip requests
  useEffect(() => {
    if (dipRequestCount === 0 || dipRequestCount === lastDipHandledRef.current) return;
    if (reducedRef.current) {
      lastDipHandledRef.current = dipRequestCount;
      advanceInkColor();
      return;
    }
    lastDipHandledRef.current = dipRequestCount;
    setIsDipping(true);
    dipAnimRef.current = {
      active: true,
      startTime: performance.now(),
      colorChanged: false,
      dropSpawned: false,
      savedX: penStateRef.current.x,
      savedY: penStateRef.current.y,
    };
  }, [dipRequestCount, advanceInkColor, setIsDipping]);

  // Unified high-frequency animation loop (intro + scroll engine + dip + hover + pen physics)
  useEffect(() => {
    let rafId = 0;

    // If reduced motion: paint hero word in full & reveal greeting right away
    if (reducedRef.current) {
      introWordColorRef.current = inkHexRef.current;
      renderHeroWord({ main: 1, cross: 1, dot: 1, swoosh: 1 }, inkHexRef.current);
      revealAllGreetingChars(inkHexRef.current);
      setSealStamped(true);
      finishIntro();
      return undefined;
    }

    // Wait briefly for fonts so greeting span rects are crisp before starting intro
    let readyToStartIntro = false;
    const fontTimeout = window.setTimeout(() => {
      readyToStartIntro = true;
    }, 650);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        window.clearTimeout(fontTimeout);
        readyToStartIntro = true;
      });
    }

    // Instant finish intro if user scrolls during intro
    const onEarlyScroll = () => {
      if (window.scrollY > 4 && !introStateRef.current.finished) {
        introStateRef.current.finished = true;
        renderHeroWord({ main: 1, cross: 1, dot: 1, swoosh: 1 }, introWordColorRef.current);
        revealAllGreetingChars(introWordColorRef.current);
        finishIntro();
      }
    };
    window.addEventListener('scroll', onEarlyScroll, { passive: true });

    const tick = (now) => {
      const pageEl = pageRef.current;
      const penEl = penElRef.current;
      const pageRect = pageEl?.getBoundingClientRect() || { left: 0, top: 0 };

      let targetX = penStateRef.current.x;
      let targetY = penStateRef.current.y;
      let targetLift = 1;
      let instantSnap = false;
      let gentleTilt = false;

      // ─── 1. BOTTLE DIP SEQUENCE (takes priority while active) ───
      if (dipAnimRef.current.active && bottleRef.current) {
        const da = dipAnimRef.current;
        const bRect = bottleRef.current.getBoundingClientRect();
        const mouthX = bRect.left + (BOTTLE_MOUTH_CX / BOTTLE_VIEW_W) * bRect.width;
        const mouthY = bRect.top + (BOTTLE_MOUTH_CY / BOTTLE_VIEW_H) * bRect.height;
        const elapsed = (now - da.startTime) / 1000;

        if (elapsed < 0.42) {
          // Glide lifted over the bottle mouth
          const t = easeInOutCubic(elapsed / 0.42);
          targetX = da.savedX + (mouthX - da.savedX) * t;
          targetY = da.savedY + (mouthY - 26 - da.savedY) * t - Math.sin(t * Math.PI) * 32;
          targetLift = 1;
        } else if (elapsed < 0.72) {
          // Plunge nib tip slightly beneath ink surface
          const t = easeInOutCubic((elapsed - 0.42) / 0.3);
          targetX = mouthX;
          targetY = mouthY - 26 + 31 * t;
          targetLift = 1 - t * 0.85;
        } else if (elapsed < 0.96) {
          // Dwell inside ink, switch colour & ripple
          targetX = mouthX;
          targetY = mouthY + 5;
          targetLift = 0.15;
          if (!da.colorChanged) {
            da.colorChanged = true;
            const nextIdx = (inkIndexRef.current + 1) % INK_COLORS.length;
            const nextHex = INK_COLORS[nextIdx].hex;
            advanceInkColor();
            if (!da.dropSpawned) {
              da.dropSpawned = true;
              const dropId = `${Date.now()}-${Math.random()}`;
              setDrops((prev) => [
                ...prev.slice(-3),
                { id: dropId, x: mouthX, y: mouthY - 12, color: nextHex },
              ]);
              window.setTimeout(() => {
                setDrops((prev) => prev.filter((d) => d.id !== dropId));
              }, 700);
            }
          }
        } else if (elapsed < 1.32) {
          // Lift gracefully out of the bottle
          const t = easeInOutCubic((elapsed - 0.96) / 0.36);
          targetX = mouthX;
          targetY = mouthY + 5 - 42 * t;
          targetLift = 0.15 + 0.85 * t;
        } else if (elapsed < 1.72) {
          // Return toward where pen was resting
          const t = easeInOutCubic((elapsed - 1.32) / 0.4);
          targetX = mouthX + (da.savedX - mouthX) * t;
          targetY = mouthY - 37 + (da.savedY - (mouthY - 37)) * t - Math.sin(t * Math.PI) * 26;
          targetLift = 1;
        } else {
          da.active = false;
          setIsDipping(false);
        }
      }
      // ─── 2. HERO INTRO TIMELINE (~7.2s, runs once) ───
      else if (!introStateRef.current.finished && !introDoneRef.current) {
        const isState = introStateRef.current;
        if (readyToStartIntro && !isState.started) {
          isState.started = true;
          isState.startTime = now;
          introWordColorRef.current = inkHexRef.current;
          if (heroGreetingRef.current) {
            isState.greetLines = measureWriteLines(heroGreetingRef.current, pageRect);
          }
          // Pre-position off-screen right so it glides in smoothly
          const startOffX = window.innerWidth + 140;
          const startOffY = (isState.greetLines[0]?.cy || window.innerHeight * 0.25) - 24;
          penStateRef.current.x = startOffX;
          penStateRef.current.y = startOffY;
          penStateRef.current.initialized = true;
        }

        if (isState.started && isState.samples) {
          const tSec = (now - isState.startTime) / 1000;
          const gLine = isState.greetLines[0];
          const canvasEl = heroCanvasRef.current;
          const cRect = canvasEl?.getBoundingClientRect() || {
            left: window.innerWidth * 0.1,
            top: window.innerHeight * 0.35,
            width: Math.min(880, window.innerWidth * 0.92),
            height: Math.min(880, window.innerWidth * 0.92) * (300 / 760),
          };
          const toScreen = (lx, ly) => ({
            x: cRect.left + (lx / HERO_WORD_WIDTH) * cRect.width,
            y: cRect.top + (ly / HERO_WORD_HEIGHT) * cRect.height,
          });
          const wordCol = introWordColorRef.current;

          const startGreetX = gLine ? gLine.left + pageRect.left : cRect.left + 80;
          const startGreetY = gLine ? gLine.cy + pageRect.top : cRect.top - 40;
          const endGreetX = gLine ? gLine.right + pageRect.left : cRect.left + 260;
          const endGreetY = startGreetY;

          const pMainStart = toScreen(PORTFOLIO_STROKES.main[0][0], PORTFOLIO_STROKES.main[0][1]);
          const pMainEnd = toScreen(
            PORTFOLIO_STROKES.main[PORTFOLIO_STROKES.main.length - 1][0],
            PORTFOLIO_STROKES.main[PORTFOLIO_STROKES.main.length - 1][1]
          );
          const pCrossStart = toScreen(PORTFOLIO_STROKES.cross[0][0], PORTFOLIO_STROKES.cross[0][1]);
          const pCrossEnd = toScreen(
            PORTFOLIO_STROKES.cross[PORTFOLIO_STROKES.cross.length - 1][0],
            PORTFOLIO_STROKES.cross[PORTFOLIO_STROKES.cross.length - 1][1]
          );
          const pDotStart = toScreen(PORTFOLIO_STROKES.dot[0][0], PORTFOLIO_STROKES.dot[0][1]);
          const pDotEnd = toScreen(
            PORTFOLIO_STROKES.dot[PORTFOLIO_STROKES.dot.length - 1][0],
            PORTFOLIO_STROKES.dot[PORTFOLIO_STROKES.dot.length - 1][1]
          );
          const pSwooshStart = toScreen(PORTFOLIO_STROKES.swoosh[0][0], PORTFOLIO_STROKES.swoosh[0][1]);
          const pSwooshEnd = toScreen(
            PORTFOLIO_STROKES.swoosh[PORTFOLIO_STROKES.swoosh.length - 1][0],
            PORTFOLIO_STROKES.swoosh[PORTFOLIO_STROKES.swoosh.length - 1][1]
          );
          swooshEndViewportRef.current = pSwooshEnd;

          if (tSec < 0.7) {
            // 1. Glide in from off-screen right, lifted
            const p = easeInOutCubic(tSec / 0.7);
            const fromX = window.innerWidth + 140;
            const fromY = startGreetY - 24;
            targetX = fromX + (startGreetX - fromX) * p;
            targetY = fromY + (startGreetY - fromY) * p - Math.sin(p * Math.PI) * 24;
            targetLift = 1;
          } else if (tSec < 1.8) {
            // 2. Write "hi, i'm <name>" with cursive loops
            const p = Math.min(1, (tSec - 0.7) / 1.1);
            if (gLine) {
              const loopPt = getWriteLoopPoint(gLine, p);
              targetX = loopPt.x + pageRect.left;
              targetY = loopPt.y + pageRect.top;
              const passX = gLine.left + p * gLine.width;
              gLine.chars.forEach((c) => {
                if (passX >= c.cx - 4) {
                  c.el.classList.add('is-inked');
                  c.el.style.color = wordCol;
                }
              });
            }
            targetLift = 0;
          } else if (tSec < 2.25) {
            // 3. Lift arc to start of "portfolio"
            revealAllGreetingChars(wordCol);
            const p = easeInOutCubic((tSec - 1.8) / 0.45);
            targetX = endGreetX + (pMainStart.x - endGreetX) * p;
            targetY = endGreetY + (pMainStart.y - endGreetY) * p - Math.sin(p * Math.PI) * 28;
            targetLift = 1;
          } else if (tSec < 5.55) {
            // 4. Write "portfolio" main joined-up stroke incrementally (silky 60fps+, dead-on nib lock)
            const p = Math.min(1, (tSec - 2.25) / 3.3);
            const tip = renderHeroWordIncremental({ main: p, cross: 0, dot: 0, swoosh: 0 }, wordCol);
            const sp = tip || isState.samples.main[0];
            const screenPt = toScreen(sp.x, sp.y);
            targetX = screenPt.x;
            targetY = screenPt.y;
            targetLift = 0;
            instantSnap = true;
            gentleTilt = true;
          } else if (tSec < 5.75) {
            // Lift to t crossbar
            renderHeroWordIncremental({ main: 1, cross: 0, dot: 0, swoosh: 0 }, wordCol);
            const p = easeInOutCubic((tSec - 5.55) / 0.2);
            targetX = pMainEnd.x + (pCrossStart.x - pMainEnd.x) * p;
            targetY = pMainEnd.y + (pCrossStart.y - pMainEnd.y) * p - Math.sin(p * Math.PI) * 28;
            targetLift = 1;
          } else if (tSec < 6.08) {
            // 5. Cross the t (~0.33s)
            const p = Math.min(1, (tSec - 5.75) / 0.33);
            const tip = renderHeroWordIncremental({ main: 1, cross: p, dot: 0, swoosh: 0 }, wordCol);
            const sp = tip || isState.samples.cross[0];
            const screenPt = toScreen(sp.x, sp.y);
            targetX = screenPt.x;
            targetY = screenPt.y;
            targetLift = 0;
            instantSnap = true;
            gentleTilt = true;
          } else if (tSec < 6.24) {
            // Lift to i dot
            renderHeroWordIncremental({ main: 1, cross: 1, dot: 0, swoosh: 0 }, wordCol);
            const p = easeInOutCubic((tSec - 6.08) / 0.16);
            targetX = pCrossEnd.x + (pDotStart.x - pCrossEnd.x) * p;
            targetY = pCrossEnd.y + (pDotStart.y - pCrossEnd.y) * p - Math.sin(p * Math.PI) * 24;
            targetLift = 1;
          } else if (tSec < 6.38) {
            // 6. Dot the i (~0.14s)
            const p = Math.min(1, (tSec - 6.24) / 0.14);
            const tip = renderHeroWordIncremental({ main: 1, cross: 1, dot: p, swoosh: 0 }, wordCol);
            const sp = tip || isState.samples.dot[0];
            const screenPt = toScreen(sp.x, sp.y);
            targetX = screenPt.x;
            targetY = screenPt.y;
            targetLift = 0;
            instantSnap = true;
            gentleTilt = true;
          } else if (tSec < 6.56) {
            // Lift to swoosh start
            renderHeroWordIncremental({ main: 1, cross: 1, dot: 1, swoosh: 0 }, wordCol);
            const p = easeInOutCubic((tSec - 6.38) / 0.18);
            targetX = pDotEnd.x + (pSwooshStart.x - pDotEnd.x) * p;
            targetY = pDotEnd.y + (pSwooshStart.y - pDotEnd.y) * p - Math.sin(p * Math.PI) * 22;
            targetLift = 1;
          } else if (tSec < 7.56) {
            // 7. Signature underline swoosh (1.0s)
            const p = Math.min(1, (tSec - 6.56) / 1.0);
            const tip = renderHeroWordIncremental({ main: 1, cross: 1, dot: 1, swoosh: p }, wordCol);
            const sp = tip || isState.samples.swoosh[0];
            const screenPt = toScreen(sp.x, sp.y);
            targetX = screenPt.x;
            targetY = screenPt.y;
            targetLift = 0;
            instantSnap = true;
            gentleTilt = true;
          } else {
            // Intro complete!
            renderHeroWord({ main: 1, cross: 1, dot: 1, swoosh: 1 }, wordCol);
            revealAllGreetingChars(wordCol);
            isState.finished = true;
            finishIntro();
            targetX = pSwooshEnd.x;
            targetY = pSwooshEnd.y;
            targetLift = 1;
          }
        }
      }
      // ─── 3. SCROLL-DRIVEN CONTINUOUS WRITING ENGINE ───
      else {
        const pieces = piecesRef.current;
        const scrollY = window.scrollY;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

        let targetVirtual = 0;
        if (scrollY >= 2 && pieces.length > 0) {
          const lastEnd = pieces[pieces.length - 1].vEnd;
          const tail = lastEnd - Math.max(0, maxScroll - 20 - scrollY) * 2.5;
          targetVirtual = Math.max(scrollY + window.innerHeight * 0.62, tail);
        }

        // Smooth easing (22% per frame) so fast scroll still reads like writing & rewinds cleanly
        virtualPosRef.current += (targetVirtual - virtualPosRef.current) * 0.22;
        if (Math.abs(targetVirtual - virtualPosRef.current) < 0.25) {
          virtualPosRef.current = targetVirtual;
        }
        const vPos = virtualPosRef.current;

        let activePiece = null;
        let lastFinishedPiece = null;
        let sealShouldBeStamped = false;

        for (let i = 0; i < pieces.length; i += 1) {
          const p = pieces[i];
          const span = Math.max(1, p.vEnd - p.vStart);
          const nextProg = Math.max(0, Math.min(1, (vPos - p.vStart) / span));
          p.progress = nextProg;

          if (p.type === 'ink' || p.type === 'thread') {
            if (nextProg <= 0.001) {
              p.color = null;
              p.pathInfo.el.style.strokeDashoffset = `${p.pathInfo.length + 1}`;
              if (p.cardEl) p.cardEl.classList.remove('is-ticked');
            } else {
              if (!p.color) {
                p.color = inkHexRef.current;
                p.pathInfo.el.setAttribute('stroke', p.color);
              }
              const offset = p.pathInfo.length * (1 - nextProg);
              p.pathInfo.el.style.strokeDashoffset = `${offset}`;
              if (p.cardEl) {
                if (nextProg > 0.18) p.cardEl.classList.add('is-ticked');
                else p.cardEl.classList.remove('is-ticked');
              }
              if (p.triggersSeal && nextProg >= 0.85) {
                sealShouldBeStamped = true;
              }
            }
          } else if (p.type === 'write') {
            const chars = p.line.chars;
            if (nextProg <= 0.001) {
              p.color = null;
              chars.forEach((c) => c.el.classList.remove('is-inked'));
              p.fadeEls.forEach((fe) => fe.classList.remove('is-revealed'));
            } else {
              if (!p.color) p.color = inkHexRef.current;
              const passX = p.line.left + nextProg * p.line.width;
              chars.forEach((c) => {
                if (passX >= c.cx - 4) {
                  c.el.classList.add('is-inked');
                  c.el.style.color = p.color;
                } else {
                  c.el.classList.remove('is-inked');
                }
              });
              // Companion section content fades in at 35% of heading progress
              if (nextProg >= 0.35) {
                p.fadeEls.forEach((fe) => fe.classList.add('is-revealed'));
              } else {
                p.fadeEls.forEach((fe) => fe.classList.remove('is-revealed'));
              }
            }
          }

          if (nextProg > 0 && nextProg < 1) {
            activePiece = p;
          } else if (nextProg >= 1) {
            lastFinishedPiece = p;
          }
        }

        if (sealShouldBeStamped !== sealedRef.current) {
          sealedRef.current = sealShouldBeStamped;
          setSealStamped(sealShouldBeStamped);
        }

        // Determine pen target: hero pointer hover/doodle takes precedence at very top
        if (scrollY < 45 && heroPointerRef.current.active) {
          targetX = heroPointerRef.current.x;
          targetY = heroPointerRef.current.y;
          targetLift = heroPointerRef.current.down ? 0 : 1;
          instantSnap = heroPointerRef.current.down;
        } else if (activePiece) {
          if (activePiece.type === 'move') {
            const t = activePiece.progress;
            const x = activePiece.fromX + (activePiece.toX - activePiece.fromX) * t;
            const y =
              activePiece.fromY +
              (activePiece.toY - activePiece.fromY) * t -
              Math.sin(t * Math.PI) * 18;
            targetX = pageRect.left + x;
            targetY = pageRect.top + y;
            targetLift = 1;
          } else if (activePiece.type === 'write') {
            const lp = getWriteLoopPoint(activePiece.line, activePiece.progress);
            targetX = pageRect.left + lp.x;
            targetY = pageRect.top + lp.y;
            targetLift = 0;
          } else {
            const tip = getSvgTip(activePiece.pathInfo, activePiece.progress);
            targetX = pageRect.left + tip.x;
            targetY = pageRect.top + tip.y;
            targetLift = 0;
          }
        } else if (lastFinishedPiece) {
          if (lastFinishedPiece.type === 'move') {
            targetX = pageRect.left + lastFinishedPiece.toX;
            targetY = pageRect.top + lastFinishedPiece.toY;
          } else if (lastFinishedPiece.type === 'write') {
            targetX = pageRect.left + lastFinishedPiece.line.right;
            targetY = pageRect.top + lastFinishedPiece.line.cy;
          } else {
            const tip = getSvgTip(lastFinishedPiece.pathInfo, 1);
            targetX = pageRect.left + tip.x;
            targetY = pageRect.top + tip.y;
          }
          targetLift = 1;
        } else if (swooshEndViewportRef.current) {
          // Resting lifted at the end of hero swoosh
          targetX = swooshEndViewportRef.current.x;
          targetY = swooshEndViewportRef.current.y;
          targetLift = 1;
        } else {
          const canvasEl = heroCanvasRef.current;
          if (canvasEl) {
            const cRect = canvasEl.getBoundingClientRect();
            targetX = cRect.left + (70 / HERO_WORD_WIDTH) * cRect.width;
            targetY = cRect.top + (244 / HERO_WORD_HEIGHT) * cRect.height;
          }
          targetLift = 1;
        }
      }

      // ─── 4. PEN PHYSICS (55% lerp, ±9° velocity tilt, lift + drop-shadow) ───
      if (penEl) {
        const ps = penStateRef.current;
        if (!ps.initialized) {
          ps.x = targetX;
          ps.y = targetY;
          ps.initialized = true;
        }
        const lerp = instantSnap ? 1 : 0.55;
        const prevX = ps.x;
        ps.x += (targetX - ps.x) * lerp;
        ps.y += (targetY - ps.y) * lerp;
        const rawVx = ps.x - prevX;
        const vxAlpha = gentleTilt ? 0.14 : 0.35;
        ps.vx += (rawVx - ps.vx) * vxAlpha;
        ps.lift += (targetLift - ps.lift) * (instantSnap ? 0.45 : 0.22);

        const maxTilt = gentleTilt ? 4.5 : 9;
        const tilt = Math.max(-maxTilt, Math.min(maxTilt, ps.vx * (gentleTilt ? 0.28 : 0.42)));
        const penW = penEl.offsetWidth || 42;
        const penH = penEl.offsetHeight || 240;
        const tipOffsetX = (PEN_TIP_X / PEN_VIEW_W) * penW;
        const tipOffsetY = (PEN_TIP_Y / PEN_VIEW_H) * penH;

        const liftY = -12 * ps.lift;
        const liftX = 4 * ps.lift;

        penEl.style.transformOrigin = `${tipOffsetX.toFixed(2)}px ${tipOffsetY.toFixed(2)}px`;
        penEl.style.transform = `translate3d(${(ps.x - tipOffsetX + liftX).toFixed(2)}px, ${(ps.y - tipOffsetY + liftY).toFixed(2)}px, 0) rotate(${(PEN_BASE_ANGLE + tilt).toFixed(2)}deg)`;

        // Drop shadow softens and drifts further away as pen lifts off the page
        const shX = (2 + 11 * ps.lift).toFixed(1);
        const shY = (3 + 16 * ps.lift).toFixed(1);
        const shBlur = (2.5 + 11.5 * ps.lift).toFixed(1);
        const shAlpha = (0.3 - 0.14 * ps.lift).toFixed(2);
        penEl.style.filter = `drop-shadow(${shX}px ${shY}px ${shBlur}px rgba(22, 22, 26, ${shAlpha}))`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(fontTimeout);
      window.removeEventListener('scroll', onEarlyScroll);
    };
  }, [
    advanceInkColor,
    bottleRef,
    finishIntro,
    heroCanvasRef,
    heroGreetingRef,
    heroPointerRef,
    pageRef,
    renderHeroWord,
    renderHeroWordIncremental,
    revealAllGreetingChars,
    sealRef,
    setIsDipping,
    setSealStamped,
  ]);

  return (
    <>
      {/* Full-document SVG ink drawing layer */}
      <svg
        ref={svgRef}
        className="ink-scroll-svg"
        aria-hidden="true"
      />

      {/* Fixed Fountain Pen hovering/writing with exact nib tip pinned to ink */}
      {!reducedMotion && (
        <div
          ref={penElRef}
          className="ink-pen-layer"
          aria-hidden="true"
          style={{ transform: 'translate3d(-400px, -400px, 0)' }}
        >
          <FountainPenProp inkHex={inkHex} style={{ width: '100%', height: '100%', display: 'block' }} />
        </div>
      )}

      {/* Falling ink drop beads triggered after dipping in the ink bottle */}
      {drops.map((d) => (
        <span
          key={d.id}
          className="ink-drop-bead"
          aria-hidden="true"
          style={{
            left: `${d.x}px`,
            top: `${d.y}px`,
            backgroundColor: d.color,
          }}
        />
      ))}
    </>
  );
};

export default InkEngine;
