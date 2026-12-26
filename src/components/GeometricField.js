import React, { useEffect, useRef } from "react";

// Animated background: concentric rings centred on the viewport. Each ring is a regular
// polygon (3–8 sides) that morphs to a circle and back in a wave travelling outwards;
// neighbouring rings counter-rotate. The cursor bends and lights up nearby rings, clicks
// send a shockwave, and scrolling spins everything faster. Colours come from the theme tokens.

const TAU = Math.PI * 2;
const SPACING = 40;
const ACCENTS = ["--amber", "--blue", "--violet", "--green", "--rose", "--cyan", "--orange"];

const LENS_R = 170;
const LENS_PUSH = 28;
const GLOW_R = 220;

const RIPPLE_SPEED = 560;
const RIPPLE_BAND = 46;
const RIPPLE_PUSH = 16;
const RIPPLE_LIFE = 2.4;
const MAX_RIPPLES = 6;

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
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export default function GeometricField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let still = motionQuery.matches;

    let width = 0;
    let height = 0;
    let maxR = 0;
    let ringStyle = "rgba(128,128,128,0.15)";
    let accents = [];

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

    function readColors() {
      const styles = getComputedStyle(document.documentElement);
      const ring = parseColor(styles.getPropertyValue("--ring") || "#80808026");
      ringStyle = rgba(ring, ring[3]);
      accents = ACCENTS.map((name) => parseColor(styles.getPropertyValue(name) || "#888888"));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      maxR = Math.hypot(width, height) / 2 + SPACING;
      if (!pointer.active) {
        pointer.x = pointer.tx = width / 2;
        pointer.y = pointer.ty = height / 2;
      }
    }

    // Position of angle `a` on ring `r`, morphed between polygon and circle, then displaced
    // by the cursor lens and any shockwaves. Writes into `point` to avoid allocations.
    function place(a, rot, r, sides, morph, cx, cy) {
      const seg = TAU / sides;
      const local = (((a - rot) % seg) + seg) % seg - seg / 2;
      const polyR = (r * Math.cos(Math.PI / sides)) / Math.cos(local);
      const radius = r + (polyR - r) * morph;
      let x = cx + Math.cos(a) * radius;
      let y = cy + Math.sin(a) * radius;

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
        const push = Math.exp(-offset * offset) * RIPPLE_PUSH * (1 - ripple.age / RIPPLE_LIFE);
        x += (dx / d) * push;
        y += (dy / d) * push;
      }

      point.x = x;
      point.y = y;
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2 + (pointer.x - width / 2) * 0.04 * pointer.strength;
      const cy = height / 2 + (pointer.y - height / 2) * 0.04 * pointer.strength;
      const pointerDist = Math.hypot(pointer.x - cx, pointer.y - cy);
      const ringCount = Math.ceil(maxR / SPACING);

      ctx.lineJoin = "round";

      for (let i = 1; i <= ringCount; i++) {
        const r = i * SPACING;
        const fade = smooth(1 - r / maxR);
        if (fade < 0.01) continue;

        const sides = 3 + ((i - 1) % 6);
        const dir = i % 2 ? 1 : -1;
        const rot = spin * dir * 0.08 * (1 + 3 / i) + i * 0.3;
        const morph = 0.5 + 0.5 * Math.sin(time * 0.6 - i * 0.45);
        const innerR = r * (1 - morph * (1 - Math.cos(Math.PI / sides)));
        const accent = accents[i % accents.length];

        const steps = Math.max(36, Math.round((TAU * r) / 12));
        const path = new Path2D();
        for (let k = 0; k <= steps; k++) {
          place(rot + (k / steps) * TAU, rot, r, sides, morph, cx, cy);
          if (k === 0) path.moveTo(point.x, point.y);
          else path.lineTo(point.x, point.y);
        }
        path.closePath();

        ctx.globalAlpha = fade;
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = ringStyle;
        ctx.stroke(path);

        // Light up the stretch of ring near the cursor
        if (pointer.strength > 0.01 && r >= pointerDist - GLOW_R && innerR <= pointerDist + GLOW_R) {
          const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, GLOW_R);
          glow.addColorStop(0, rgba(accent, 0.95 * pointer.strength));
          glow.addColorStop(1, rgba(accent, 0));
          ctx.globalAlpha = Math.max(fade, 0.6);
          ctx.lineWidth = 2;
          ctx.strokeStyle = glow;
          ctx.stroke(path);
        }

        // Colour the band of each shockwave as it passes through
        for (const ripple of ripples) {
          const rr = ripple.age * RIPPLE_SPEED;
          const d = Math.hypot(ripple.x - cx, ripple.y - cy);
          if (r + d < rr - RIPPLE_BAND || innerR - d > rr + RIPPLE_BAND || d - r > rr + RIPPLE_BAND) continue;
          const life = 1 - ripple.age / RIPPLE_LIFE;
          const outer = rr + RIPPLE_BAND;
          const band = ctx.createRadialGradient(ripple.x, ripple.y, 0, ripple.x, ripple.y, outer);
          band.addColorStop(0, rgba(ripple.color, 0));
          band.addColorStop(Math.max(0, rr - RIPPLE_BAND) / outer, rgba(ripple.color, 0));
          band.addColorStop(rr / outer, rgba(ripple.color, 0.9 * life));
          band.addColorStop(1, rgba(ripple.color, 0));
          ctx.globalAlpha = Math.max(fade, 0.5);
          ctx.lineWidth = 2;
          ctx.strokeStyle = band;
          ctx.stroke(path);
        }

        // Corner dots, brightest when the ring is fully polygonal
        ctx.globalAlpha = fade * (0.25 + 0.75 * morph);
        ctx.fillStyle = rgba(accent, 0.9);
        ctx.beginPath();
        for (let c = 0; c < sides; c++) {
          place(rot + (c / sides) * TAU, rot, r, sides, morph, cx, cy);
          ctx.moveTo(point.x + 1.8, point.y);
          ctx.arc(point.x, point.y, 1.8, 0, TAU);
        }
        ctx.fill();
      }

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
    const onPointerUp = (event) => {
      if (event.pointerType === "touch") pointer.active = false;
    };
    const onPointerDown = (event) => {
      if (still) return;
      ripples.push({ x: event.clientX, y: event.clientY, age: 0, color: accents[rippleCount++ % accents.length] });
      if (ripples.length > MAX_RIPPLES) ripples.shift();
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

    readColors();
    resize();
    start();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerout", onPointerOut);
    window.addEventListener("pointerup", onPointerUp);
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
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      motionQuery.removeEventListener("change", onMotionChange);
      themeObserver.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="geo-field" aria-hidden="true" />;
}
