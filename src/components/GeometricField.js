import React, { useEffect, useRef } from "react";

// Animated background: a square vortex. Nested squares, each smaller and rotated a little
// further than the last, form a tunnel: centred on the home page, right of the text elsewhere,
// gliding between the two. Lines are fainter behind the text; highlights are full strength. The cursor bends and lights
// up nearby edges and its horizontal position sets the twist, clicks send a shockwave, and
// scrolling spins and winds the vortex tighter. Colours come from the theme tokens.

const TAU = Math.PI * 2;
const SHRINK = 0.92;
const MAX_SQUARES = 54;
const QUIET = 0.35; // line strength behind the text, relative to the page edges
const EDGE_STEP = 18;
const ACCENTS = ["--amber", "--blue", "--violet", "--green", "--rose", "--cyan", "--orange"];

const LENS_R = 170;
const LENS_PUSH = 28;
const GLOW_R = 220;

const RIPPLE_SPEED = 560;
const RIPPLE_BAND = 46;
const RIPPLE_PUSH = 16;
const RIPPLE_LIFE = 2.4;
const MAX_RIPPLES = 6;

// Highlights are drawn as solid strokes grouped into this many brightness levels
const LEVELS = 5;

function parseColor(value) {
  let hex = value.trim().replace("#", "");
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  return [
    parseInt(hex.slice(0, 2), 16) || 0,
    parseInt(hex.slice(2, 4), 16) || 0,
    parseInt(hex.slice(4, 6), 16) || 0,
    hex.length >= 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1,
  ];
}

const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`;
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export default function GeometricField({ centred = false }) {
  const canvasRef = useRef(null);
  const centredRef = useRef(centred);
  const redrawRef = useRef(null);

  useEffect(() => {
    centredRef.current = centred;
    redrawRef.current?.();
  }, [centred]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let still = motionQuery.matches;

    let width = 0;
    let height = 0;
    let diagonal = 0;
    let ringStyle = "rgba(128,128,128,0.15)";
    let accents = [];
    let dotStyles = [];
    let centreX = 0;
    let centreY = 0;
    let layout = centredRef.current ? 1 : 0; // 0 = right of the text, 1 = centred

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false, strength: 0 };
    const ripples = [];
    const point = { x: 0, y: 0 };
    let time = 0;
    let spin = 0;
    let spinBoost = 0;
    let lastScroll = window.scrollY;
    let last = performance.now();
    let raf = 0;
    let rippleCount = 0;
    let tap = null;

    function readColors() {
      const styles = getComputedStyle(document.documentElement);
      const ring = parseColor(styles.getPropertyValue("--ring") || "#80808026");
      accents = ACCENTS.map((name) => parseColor(styles.getPropertyValue(name) || "#888888"));
      ringStyle = quietBehindText(ring, ring[3]);
      dotStyles = accents.map((accent) => quietBehindText(accent, 0.9));
    }

    // Horizontal fade, so the pattern stays out of the way of the text. Text runs the full
    // width on phones, so the lines never reach full strength there.
    function quietBehindText(color, alpha) {
      const edge = width < 768 ? 0.6 : 1;
      const fade = ctx.createLinearGradient(0, 0, width || 1, 0);
      fade.addColorStop(0, rgba(color, alpha * mix(QUIET, edge, layout)));
      fade.addColorStop(0.25, rgba(color, alpha * QUIET));
      fade.addColorStop(mix(0.5, 0.75, layout), rgba(color, alpha * QUIET));
      fade.addColorStop(mix(0.9, 1, layout), rgba(color, alpha * edge));
      return fade;
    }

    function place() {
      const narrow = width < 768;
      centreX = width * mix(narrow ? 1.02 : 0.88, 0.5, layout);
      centreY = height * (narrow ? 0.24 : 0.36);
      readColors();
    }

    // Sized from the element, which is 100lvh tall, so the mobile address bar showing and
    // hiding doesn't resize (and clear) the canvas mid-scroll.
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = canvas.clientWidth || window.innerWidth;
      const nextHeight = canvas.clientHeight || window.innerHeight;
      if (nextWidth === width && nextHeight === height && canvas.width === Math.round(width * dpr)) return;
      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      diagonal = Math.hypot(width, height);
      place();
      if (!pointer.active) {
        pointer.x = pointer.tx = width / 2;
        pointer.y = pointer.ty = height / 2;
      }
    }

    // Displace a point by the cursor lens and any shockwaves. Writes into `point` to avoid
    // allocations.
    function displace(x, y) {
      if (pointer.strength > 0.01) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const d2 = dx * dx + dy * dy;
        const d = Math.sqrt(d2) + 0.001;
        const push = LENS_PUSH * pointer.strength * Math.exp(-d2 / (LENS_R * LENS_R));
        x += (dx / d) * push;
        y += (dy / d) * push;
      }

      for (const ripple of ripples) {
        const dx = x - ripple.x;
        const dy = y - ripple.y;
        const d = Math.sqrt(dx * dx + dy * dy) + 0.001;
        const offset = (d - ripple.age * RIPPLE_SPEED) / RIPPLE_BAND;
        if (offset > 3 || offset < -3) continue;
        const push = Math.exp(-offset * offset) * RIPPLE_PUSH * (1 - ripple.age / RIPPLE_LIFE);
        x += (dx / d) * push;
        y += (dy / d) * push;
      }

      point.x = x;
      point.y = y;
    }

    // Adds a segment to the Path2D stored under `key` in `paths`, creating it if needed.
    function addSegment(paths, key, x0, y0, x1, y1) {
      let path = paths.get(key);
      if (!path) paths.set(key, (path = new Path2D()));
      path.moveTo(x0, y0);
      path.lineTo(x1, y1);
    }

    // Each frame builds a handful of batched paths rather than stroking every square once
    // per highlight: only segments near the cursor or inside a shockwave's band are
    // highlighted, bucketed by brightness and drawn in solid colour. This keeps clicks cheap.
    function draw() {
      ctx.clearRect(0, 0, width, height);
      const cx = centreX + (pointer.x - centreX) * 0.1 * pointer.strength;
      const cy = centreY + (pointer.y - centreY) * 0.1 * pointer.strength;
      const twist =
        0.07 +
        0.05 * Math.sin(time * 0.4) +
        (pointer.x / width - 0.5) * 0.12 * pointer.strength +
        Math.min(spinBoost * 0.004, 0.03);
      const glowOn = pointer.strength > 0.01;
      const rippleRadii = ripples.map((ripple) => ripple.age * RIPPLE_SPEED);
      const rippleLife = ripples.map((ripple) => 1 - ripple.age / RIPPLE_LIFE);

      const basePaths = new Map(); // fade level -> path
      const glowPaths = new Map(); // accent * LEVELS + level -> path
      const ripplePaths = new Map(); // ripple * LEVELS + level -> path
      const dotPaths = accents.map(() => new Path2D());

      const highlight = (x0, y0, x1, y1, accentIndex) => {
        const mx = (x0 + x1) / 2;
        const my = (y0 + y1) / 2;
        if (glowOn) {
          const d = Math.hypot(mx - pointer.x, my - pointer.y);
          if (d < GLOW_R) {
            const level = Math.ceil(pointer.strength * (1 - d / GLOW_R) * LEVELS);
            if (level > 0) addSegment(glowPaths, accentIndex * LEVELS + level - 1, x0, y0, x1, y1);
          }
        }
        for (let r = 0; r < ripples.length; r++) {
          const off = Math.abs(Math.hypot(mx - ripples[r].x, my - ripples[r].y) - rippleRadii[r]);
          if (off < RIPPLE_BAND) {
            const level = Math.ceil(rippleLife[r] * (1 - off / RIPPLE_BAND) * LEVELS);
            if (level > 0) addSegment(ripplePaths, r * LEVELS + level - 1, x0, y0, x1, y1);
          }
        }
      };

      let size = diagonal * 1.1;
      for (let i = 0; i < MAX_SQUARES && size > 4; i++, size *= SHRINK) {
        // Every sixth square is a little brighter; the tiniest ones fade into the centre
        const fadeLevel = Math.round((i % 6 === 0 ? 1 : 0.75) * smooth(size / 40) * 4);
        if (fadeLevel === 0) continue;
        let base = basePaths.get(fadeLevel);
        if (!base) basePaths.set(fadeLevel, (base = new Path2D()));

        const rot = spin * 0.1 + i * twist + Math.PI / 4;
        const outerR = size / Math.SQRT2;
        const accentIndex = i % accents.length;
        const dots = dotPaths[accentIndex];
        const steps = Math.max(4, Math.round(size / EDGE_STEP));
        let firstX = 0;
        let firstY = 0;
        let prevX = 0;
        let prevY = 0;

        for (let k = 0; k < 4; k++) {
          const a0 = rot + (k * TAU) / 4;
          const a1 = rot + ((k + 1) * TAU) / 4;
          const x0 = cx + Math.cos(a0) * outerR;
          const y0 = cy + Math.sin(a0) * outerR;
          const x1 = cx + Math.cos(a1) * outerR;
          const y1 = cy + Math.sin(a1) * outerR;
          for (let step = 0; step < steps; step++) {
            const u = step / steps;
            displace(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u);
            if (k === 0 && step === 0) {
              base.moveTo(point.x, point.y);
              firstX = point.x;
              firstY = point.y;
            } else {
              base.lineTo(point.x, point.y);
              highlight(prevX, prevY, point.x, point.y, accentIndex);
            }
            if (step === 0) {
              dots.moveTo(point.x + 1.8, point.y);
              dots.arc(point.x, point.y, 1.8, 0, TAU);
            }
            prevX = point.x;
            prevY = point.y;
          }
        }
        base.lineTo(firstX, firstY);
        highlight(prevX, prevY, firstX, firstY, accentIndex);
      }

      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = ringStyle;
      for (const [fadeLevel, path] of basePaths) {
        ctx.globalAlpha = fadeLevel / 4;
        ctx.stroke(path);
      }

      ctx.globalAlpha = 1;
      ctx.lineWidth = 2;
      for (const [key, path] of glowPaths) {
        ctx.strokeStyle = rgba(accents[Math.floor(key / LEVELS)], (0.95 * ((key % LEVELS) + 1)) / LEVELS);
        ctx.stroke(path);
      }
      for (const [key, path] of ripplePaths) {
        ctx.strokeStyle = rgba(ripples[Math.floor(key / LEVELS)].color, (0.9 * ((key % LEVELS) + 1)) / LEVELS);
        ctx.stroke(path);
      }

      ctx.globalAlpha = 0.6;
      dotStyles.forEach((style, index) => {
        ctx.fillStyle = style;
        ctx.fill(dotPaths[index]);
      });
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      spinBoost *= Math.exp(-dt * 2.5);
      spin += dt * (1 + spinBoost);

      const follow = Math.min(1, dt * 8);
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;
      pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * Math.min(1, dt * 3);

      const target = centredRef.current ? 1 : 0;
      if (layout !== target) {
        layout = Math.abs(target - layout) < 0.002 ? target : mix(layout, target, Math.min(1, dt * 3.5));
        place();
      }

      for (const ripple of ripples) ripple.age += dt;
      while (ripples.length && ripples[0].age > RIPPLE_LIFE) ripples.shift();

      draw();
      raf = requestAnimationFrame(frame);
    }

    function start() {
      cancelAnimationFrame(raf);
      if (still) {
        pointer.strength = 0;
        ripples.length = 0;
        draw();
      } else {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    const onPointerMove = (event) => {
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      if (!pointer.active) {
        pointer.active = true;
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
    };
    const onPointerOut = (event) => {
      if (!event.relatedTarget) pointer.active = false;
    };
    const addRipple = (x, y) => {
      if (still) return;
      ripples.push({ x, y, age: 0, color: accents[rippleCount++ % accents.length] });
      if (ripples.length > MAX_RIPPLES) ripples.shift();
    };
    // Mouse presses ripple straight away; on touch only a short, still tap does, so scroll
    // swipes don't fire shockwaves.
    const onPointerDown = (event) => {
      if (event.pointerType === "touch") tap = { x: event.clientX, y: event.clientY, time: performance.now() };
      else addRipple(event.clientX, event.clientY);
    };
    const onPointerUp = (event) => {
      if (event.pointerType !== "touch") return;
      pointer.active = false;
      if (tap && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < 12 && performance.now() - tap.time < 500) {
        addRipple(event.clientX, event.clientY);
      }
      tap = null;
    };
    // The browser cancels the pointer when it takes a touch over for scrolling
    const onPointerCancel = () => {
      pointer.active = false;
      tap = null;
    };
    const onScroll = () => {
      const delta = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      spinBoost = Math.min(spinBoost + Math.abs(delta) * 0.02, 8);
    };
    const onResize = () => {
      resize();
      if (still) draw();
    };
    const onMotionChange = () => {
      still = motionQuery.matches;
      start();
    };
    const themeObserver = new MutationObserver(() => {
      readColors();
      if (still) draw();
    });

    resize();
    start();
    redrawRef.current = () => {
      if (!still) return; // the animation loop glides there by itself
      layout = centredRef.current ? 1 : 0;
      place();
      draw();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerout", onPointerOut);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    motionQuery.addEventListener("change", onMotionChange);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      motionQuery.removeEventListener("change", onMotionChange);
      themeObserver.disconnect();
      redrawRef.current = null;
    };
  }, []);

  return <canvas ref={canvasRef} className="geo-field" aria-hidden="true" />;
}
