"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface IntroSequenceProps {
  onSplitStart: () => void;
  onComplete: () => void;
}

type Phase = "loading" | "shooting" | "impact" | "splitting" | "done";

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  twinkleSpeed: number;
  twinkleOffset: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  hue: number;
  history: { x: number; y: number }[];
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  lineWidth: number;
  color: string;
}

export default function IntroSequence({
  onSplitStart,
  onComplete,
}: IntroSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<Phase>("loading");

  const phaseRef = useRef<Phase>("loading");
  const callbacksRef = useRef({ onSplitStart, onComplete });

  useEffect(() => {
    callbacksRef.current = { onSplitStart, onComplete };
  }, [onSplitStart, onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    // Ambient background stars
    const stars: Star[] = Array.from({ length: 130 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.4 + 0.3,
      alpha: Math.random() * 0.65 + 0.15,
      twinkleSpeed: Math.random() * 0.003 + 0.001,
      twinkleOffset: Math.random() * Math.PI * 2,
    }));

    const sparks: Spark[] = [];
    const shockwaves: Shockwave[] = [];

    // Shooting star state
    const starTrail: { x: number; y: number }[] = [];
    let flashAlpha = 0;
    let crackProgress = 0;
    let impactTriggered = false;
    let splitTriggered = false;
    let doneTriggered = false;

    const LOAD_DURATION = 1000; // 1.0s exact loading bar
    const SHOOT_DURATION = 360; // 0.36s comet flight
    const IMPACT_HOLD = 170; // brief freeze/shake before split
    const SPLIT_DURATION = 950; // curtains parting

    const startTime = performance.now();

    const spawnImpactVFX = (cx: number, cy: number) => {
      flashAlpha = 0.95;

      // Dual expanding shockwave rings
      shockwaves.push(
        {
          x: cx,
          y: cy,
          radius: 8,
          maxRadius: Math.max(width, height) * 0.55,
          alpha: 0.95,
          lineWidth: 4,
          color: "165, 243, 252",
        },
        {
          x: cx,
          y: cy,
          radius: 4,
          maxRadius: Math.max(width, height) * 0.38,
          alpha: 0.8,
          lineWidth: 2,
          color: "255, 255, 255",
        }
      );

      // 115 high-velocity glowing sparks
      for (let i = 0; i < 115; i++) {
        const isSeamSpark = i < 35;
        const angle = isSeamSpark
          ? (Math.random() < 0.5 ? 0 : Math.PI) + (Math.random() - 0.5) * 0.22
          : Math.random() * Math.PI * 2;
        const speed = isSeamSpark
          ? Math.random() * 18 + 8
          : Math.random() * 14 + 2.5;

        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 2.6 + 1,
          alpha: 1,
          decay: Math.random() * 0.014 + 0.01,
          hue: Math.random() < 0.65 ? 192 : Math.random() < 0.85 ? 215 : 42,
          history: [],
        });
      }
    };

    const render = (now: number) => {
      const elapsed = now - startTime;
      const cx = width * 0.5;
      const cy = height * 0.5;

      ctx.clearRect(0, 0, width, height);

      // 1. Update timeline phases
      if (elapsed < LOAD_DURATION) {
        const t = Math.min(elapsed / LOAD_DURATION, 1);
        // Smooth cubic ease-out for crisp visual feel
        const eased = 1 - Math.pow(1 - t, 3);
        setProgress(Math.round(eased * 100));
      } else if (elapsed < LOAD_DURATION + SHOOT_DURATION) {
        if (phaseRef.current !== "shooting") {
          setProgress(100);
          phaseRef.current = "shooting";
          setPhase("shooting");
        }
      } else if (elapsed < LOAD_DURATION + SHOOT_DURATION + IMPACT_HOLD) {
        if (!impactTriggered) {
          impactTriggered = true;
          phaseRef.current = "impact";
          setPhase("impact");
          spawnImpactVFX(cx, cy);
        }
      } else if (
        elapsed <
        LOAD_DURATION + SHOOT_DURATION + IMPACT_HOLD + SPLIT_DURATION
      ) {
        if (!splitTriggered) {
          splitTriggered = true;
          phaseRef.current = "splitting";
          setPhase("splitting");
          callbacksRef.current.onSplitStart();
        }
      } else if (!doneTriggered) {
        doneTriggered = true;
        phaseRef.current = "done";
        setPhase("done");
        callbacksRef.current.onComplete();
      }

      // 2. Draw twinkling stars while overlay is still visible
      if (phaseRef.current !== "splitting" && phaseRef.current !== "done") {
        for (const s of stars) {
          const twinkle =
            0.5 + 0.5 * Math.sin(now * s.twinkleSpeed + s.twinkleOffset);
          ctx.fillStyle = `rgba(226, 232, 240, ${s.alpha * twinkle})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Switch to additive blending for cinematic light/plasma VFX
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 3. Draw Shooting Star during 'shooting' phase
      if (phaseRef.current === "shooting") {
        const shootT = Math.min(
          (elapsed - LOAD_DURATION) / SHOOT_DURATION,
          1
        );
        // Accelerating meteor curve
        const accel = Math.pow(shootT, 1.75);

        const startX = width * 0.94;
        const startY = height * 0.04;
        const currX = startX + (cx - startX) * accel;
        const currY = startY + (cy - startY) * accel;

        starTrail.push({ x: currX, y: currY });
        if (starTrail.length > 26) starTrail.shift();

        // Spawn trailing embers
        for (let i = 0; i < 3; i++) {
          sparks.push({
            x: currX + (Math.random() - 0.5) * 6,
            y: currY + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 2.5,
            vy: (Math.random() - 0.5) * 2.5,
            size: Math.random() * 1.8 + 0.6,
            alpha: 0.9,
            decay: 0.04,
            hue: 195,
            history: [],
          });
        }

        // Tapered glowing plasma tail
        if (starTrail.length > 1) {
          for (let i = 1; i < starTrail.length; i++) {
            const ratio = i / starTrail.length;
            const prev = starTrail[i - 1];
            const curr = starTrail[i];

            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.strokeStyle = `rgba(125, 211, 252, ${ratio * 0.85})`;
            ctx.lineWidth = ratio * 11;
            ctx.lineCap = "round";
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.strokeStyle = `rgba(255, 255, 255, ${ratio})`;
            ctx.lineWidth = ratio * 4;
            ctx.lineCap = "round";
            ctx.stroke();
          }
        }

        // Blazing comet head
        const headGlow = ctx.createRadialGradient(
          currX,
          currY,
          0,
          currX,
          currY,
          44
        );
        headGlow.addColorStop(0, "rgba(255, 255, 255, 1)");
        headGlow.addColorStop(0.25, "rgba(186, 230, 253, 0.95)");
        headGlow.addColorStop(0.55, "rgba(56, 189, 248, 0.45)");
        headGlow.addColorStop(1, "rgba(56, 189, 248, 0)");

        ctx.fillStyle = headGlow;
        ctx.beginPath();
        ctx.arc(currX, currY, 44, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Horizontal energy fracture line during impact
      if (phaseRef.current === "impact") {
        crackProgress = Math.min(crackProgress + 0.14, 1);
        const halfSpan = (width * 0.55) * crackProgress;

        const crackGrad = ctx.createLinearGradient(
          cx - halfSpan,
          cy,
          cx + halfSpan,
          cy
        );
        crackGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
        crackGrad.addColorStop(0.2, "rgba(125, 211, 252, 0.95)");
        crackGrad.addColorStop(0.5, "rgba(255, 255, 255, 1)");
        crackGrad.addColorStop(0.8, "rgba(125, 211, 252, 0.95)");
        crackGrad.addColorStop(1, "rgba(56, 189, 248, 0)");

        ctx.strokeStyle = crackGrad;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - halfSpan, cy);
        ctx.lineTo(cx + halfSpan, cy);
        ctx.stroke();
      }

      // 5. Impact flash
      if (flashAlpha > 0.01) {
        const flashGrad = ctx.createRadialGradient(
          cx,
          cy,
          0,
          cx,
          cy,
          Math.max(width, height) * 0.48
        );
        flashGrad.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha})`);
        flashGrad.addColorStop(0.3, `rgba(125, 211, 252, ${flashAlpha * 0.65})`);
        flashGrad.addColorStop(1, "rgba(14, 165, 233, 0)");

        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, width, height);
        flashAlpha *= 0.86;
      }

      // 6. Expanding shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += (sw.maxRadius - sw.radius) * 0.14;
        sw.alpha *= 0.91;
        sw.lineWidth *= 0.95;

        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${sw.color}, ${sw.alpha})`;
        ctx.lineWidth = Math.max(sw.lineWidth, 0.5);
        ctx.stroke();

        if (sw.alpha < 0.02) shockwaves.splice(i, 1);
      }

      // 7. Update & draw sparks with velocity trails
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.history.push({ x: p.x, y: p.y });
        if (p.history.length > 6) p.history.shift();

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.965;
        p.vy = p.vy * 0.965 + 0.06; // subtle gravity + drag
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        if (p.history.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.history[0].x, p.history[0].y);
          for (let j = 1; j < p.history.length; j++) {
            ctx.lineTo(p.history[j].x, p.history[j].y);
          }
          ctx.strokeStyle = `hsla(${p.hue}, 95%, 75%, ${p.alpha * 0.7})`;
          ctx.lineWidth = p.size;
          ctx.lineCap = "round";
          ctx.stroke();
        }

        ctx.fillStyle = `hsla(${p.hue}, 100%, 92%, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      if (!doneTriggered) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const isImpact = phase === "impact";
  const isSplitting = phase === "splitting" || phase === "done";

  // Shared content rendered inside both the top and bottom split panels
  const renderIntroContent = () => (
    <div className="relative flex h-full w-full flex-col items-center justify-center bg-[#04040a]">
      {/* Subtle cosmic radial glow behind name */}
      <div className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-cyan-500/10 blur-[120px]" />

      {/* Name */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <h1 className="chrome-text text-5xl font-extrabold tracking-[0.14em] uppercase sm:text-7xl md:text-8xl drop-shadow-[0_0_35px_rgba(56,189,248,0.22)]">
          Mehul Sapra
        </h1>

        {/* 1-second Loading Bar */}
        <div className="mt-10 w-64 sm:w-80">
          <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="relative h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-300 to-white shadow-[0_0_16px_rgba(125,211,252,0.95)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="font-mono-tech mt-3 flex items-center justify-between text-[11px] tracking-[0.28em] text-slate-400">
            <span>INITIALIZING</span>
            <span className="text-cyan-300">
              {String(progress).padStart(3, "0")}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden pointer-events-none">
      {/* Camera-shake wrapper on impact */}
      <motion.div
        className="relative h-full w-full"
        animate={
          isImpact
            ? {
                x: [0, -10, 9, -6, 5, 0],
                y: [0, 6, -6, 4, -3, 0],
              }
            : { x: 0, y: 0 }
        }
        transition={{ duration: 0.17, ease: "easeInOut" }}
      >
        {/* TOP HALF PANEL */}
        <motion.div
          className="absolute inset-0 will-change-transform"
          style={{ clipPath: "inset(0 0 50% 0)" }}
          animate={
            isSplitting
              ? { y: "-52%", opacity: 0.9 }
              : { y: "0%", opacity: 1 }
          }
          transition={{ duration: 0.92, ease: [0.76, 0, 0.24, 1] }}
        >
          {renderIntroContent()}
          {/* Glowing bottom fracture edge */}
          <div
            className={`absolute left-0 right-0 top-1/2 h-[2px] -translate-y-full bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_24px_rgba(125,211,252,1)] transition-opacity duration-150 ${
              isImpact || isSplitting ? "opacity-100" : "opacity-0"
            }`}
          />
        </motion.div>

        {/* BOTTOM HALF PANEL */}
        <motion.div
          className="absolute inset-0 will-change-transform"
          style={{ clipPath: "inset(50% 0 0 0)" }}
          animate={
            isSplitting
              ? { y: "52%", opacity: 0.9 }
              : { y: "0%", opacity: 1 }
          }
          transition={{ duration: 0.92, ease: [0.76, 0, 0.24, 1] }}
        >
          {renderIntroContent()}
          {/* Glowing top fracture edge */}
          <div
            className={`absolute left-0 right-0 top-1/2 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_24px_rgba(125,211,252,1)] transition-opacity duration-150 ${
              isImpact || isSplitting ? "opacity-100" : "opacity-0"
            }`}
          />
        </motion.div>
      </motion.div>

      {/* High-FPS Canvas VFX Layer on top */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-50 h-full w-full"
      />
    </div>
  );
}
