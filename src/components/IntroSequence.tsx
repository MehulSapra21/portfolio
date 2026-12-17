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
    const stars: Star[] = Array.from({ length: 140 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.5 + 0.3,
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
    const SHOOT_DURATION = 400; // 0.4s massive comet flight
    const IMPACT_HOLD = 220; // heavier impact pause + shake
    const SPLIT_DURATION = 950; // curtains parting

    const startTime = performance.now();

    const spawnImpactVFX = (cx: number, cy: number) => {
      flashAlpha = 1.0;

      const maxDim = Math.max(width, height);

      // Triple expanding shockwave rings
      shockwaves.push(
        {
          x: cx,
          y: cy,
          radius: 14,
          maxRadius: maxDim * 0.85,
          alpha: 1.0,
          lineWidth: 9,
          color: "125, 211, 252",
        },
        {
          x: cx,
          y: cy,
          radius: 8,
          maxRadius: maxDim * 0.62,
          alpha: 0.95,
          lineWidth: 5,
          color: "255, 255, 255",
        },
        {
          x: cx,
          y: cy,
          radius: 4,
          maxRadius: maxDim * 0.42,
          alpha: 0.85,
          lineWidth: 3,
          color: "56, 189, 248",
        }
      );

      // 210 high-velocity sparks & plasma fragments
      for (let i = 0; i < 210; i++) {
        const isSeamSpark = i < 65;
        const angle = isSeamSpark
          ? (Math.random() < 0.5 ? 0 : Math.PI) + (Math.random() - 0.5) * 0.25
          : Math.random() * Math.PI * 2;
        const speed = isSeamSpark
          ? Math.random() * 26 + 11
          : Math.random() * 21 + 3.5;

        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 3.8 + 1.2,
          alpha: 1,
          decay: Math.random() * 0.012 + 0.008,
          hue: Math.random() < 0.6 ? 192 : Math.random() < 0.85 ? 212 : 40,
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

      // Additive blending for cinematic plasma/light VFX
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 3. Draw Larger Shooting Star during 'shooting' phase
      if (phaseRef.current === "shooting") {
        const shootT = Math.min(
          (elapsed - LOAD_DURATION) / SHOOT_DURATION,
          1
        );
        const accel = Math.pow(shootT, 1.7);

        const startX = width * 0.96;
        const startY = height * 0.02;
        const currX = startX + (cx - startX) * accel;
        const currY = startY + (cy - startY) * accel;

        starTrail.push({ x: currX, y: currY });
        if (starTrail.length > 34) starTrail.shift();

        // Richer trailing embers
        for (let i = 0; i < 6; i++) {
          sparks.push({
            x: currX + (Math.random() - 0.5) * 16,
            y: currY + (Math.random() - 0.5) * 16,
            vx: (Math.random() - 0.5) * 3.8,
            vy: (Math.random() - 0.5) * 3.8,
            size: Math.random() * 2.6 + 0.9,
            alpha: 0.95,
            decay: 0.032,
            hue: Math.random() < 0.75 ? 195 : 215,
            history: [],
          });
        }

        // Thick, multi-layered plasma tail
        if (starTrail.length > 1) {
          for (let i = 1; i < starTrail.length; i++) {
            const ratio = i / starTrail.length;
            const prev = starTrail[i - 1];
            const curr = starTrail[i];

            // Outer blue-cyan plasma halo
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${ratio * 0.55})`;
            ctx.lineWidth = ratio * 38;
            ctx.lineCap = "round";
            ctx.stroke();

            // Mid electric cyan trail
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.strokeStyle = `rgba(125, 211, 252, ${ratio * 0.9})`;
            ctx.lineWidth = ratio * 22;
            ctx.lineCap = "round";
            ctx.stroke();

            // White-hot core
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.strokeStyle = `rgba(255, 255, 255, ${ratio})`;
            ctx.lineWidth = ratio * 9.5;
            ctx.lineCap = "round";
            ctx.stroke();
          }
        }

        // Massive blazing comet head
        const headGlow = ctx.createRadialGradient(
          currX,
          currY,
          0,
          currX,
          currY,
          92
        );
        headGlow.addColorStop(0, "rgba(255, 255, 255, 1)");
        headGlow.addColorStop(0.22, "rgba(224, 242, 254, 0.98)");
        headGlow.addColorStop(0.45, "rgba(125, 211, 252, 0.7)");
        headGlow.addColorStop(0.75, "rgba(14, 165, 233, 0.28)");
        headGlow.addColorStop(1, "rgba(14, 165, 233, 0)");

        ctx.fillStyle = headGlow;
        ctx.beginPath();
        ctx.arc(currX, currY, 92, 0, Math.PI * 2);
        ctx.fill();

        // Anamorphic horizontal flare across comet head
        const flareGrad = ctx.createLinearGradient(
          currX - 130,
          currY,
          currX + 130,
          currY
        );
        flareGrad.addColorStop(0, "rgba(125, 211, 252, 0)");
        flareGrad.addColorStop(0.35, "rgba(186, 230, 253, 0.55)");
        flareGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.95)");
        flareGrad.addColorStop(0.65, "rgba(186, 230, 253, 0.55)");
        flareGrad.addColorStop(1, "rgba(125, 211, 252, 0)");

        ctx.strokeStyle = flareGrad;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(currX - 130, currY);
        ctx.lineTo(currX + 130, currY);
        ctx.stroke();
      }

      // 4. Heavier horizontal energy fracture beam during impact
      if (phaseRef.current === "impact") {
        crackProgress = Math.min(crackProgress + 0.16, 1);
        const halfSpan = width * 0.65 * crackProgress;

        const outerCrackGrad = ctx.createLinearGradient(
          cx - halfSpan,
          cy,
          cx + halfSpan,
          cy
        );
        outerCrackGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
        outerCrackGrad.addColorStop(0.2, "rgba(56, 189, 248, 0.85)");
        outerCrackGrad.addColorStop(0.5, "rgba(224, 242, 254, 1)");
        outerCrackGrad.addColorStop(0.8, "rgba(56, 189, 248, 0.85)");
        outerCrackGrad.addColorStop(1, "rgba(56, 189, 248, 0)");

        ctx.strokeStyle = outerCrackGrad;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(cx - halfSpan, cy);
        ctx.lineTo(cx + halfSpan, cy);
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - halfSpan * 0.85, cy);
        ctx.lineTo(cx + halfSpan * 0.85, cy);
        ctx.stroke();
      }

      // 5. Massive impact bloom flash
      if (flashAlpha > 0.01) {
        const flashGrad = ctx.createRadialGradient(
          cx,
          cy,
          0,
          cx,
          cy,
          Math.max(width, height) * 0.85
        );
        flashGrad.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha})`);
        flashGrad.addColorStop(
          0.25,
          `rgba(186, 230, 253, ${flashAlpha * 0.85})`
        );
        flashGrad.addColorStop(
          0.55,
          `rgba(56, 189, 248, ${flashAlpha * 0.42})`
        );
        flashGrad.addColorStop(1, "rgba(14, 165, 233, 0)");

        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, width, height);
        flashAlpha *= 0.89;
      }

      // 6. Expanding shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += (sw.maxRadius - sw.radius) * 0.13;
        sw.alpha *= 0.92;
        sw.lineWidth *= 0.96;

        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${sw.color}, ${sw.alpha})`;
        ctx.lineWidth = Math.max(sw.lineWidth, 0.6);
        ctx.stroke();

        if (sw.alpha < 0.02) shockwaves.splice(i, 1);
      }

      // 7. Update & draw sparks with velocity trails
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.history.push({ x: p.x, y: p.y });
        if (p.history.length > 8) p.history.shift();

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.962;
        p.vy = p.vy * 0.962 + 0.07;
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
          ctx.strokeStyle = `hsla(${p.hue}, 95%, 75%, ${p.alpha * 0.78})`;
          ctx.lineWidth = p.size;
          ctx.lineCap = "round";
          ctx.stroke();
        }

        ctx.fillStyle = `hsla(${p.hue}, 100%, 94%, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.9, 0, Math.PI * 2);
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
      {/* Stronger camera-shake + impact punch-zoom */}
      <motion.div
        className="relative h-full w-full"
        animate={
          isImpact
            ? {
                x: [0, -18, 16, -13, 10, -6, 4, 0],
                y: [0, 12, -12, 9, -7, 4, -2, 0],
                scale: [1, 1.035, 0.99, 1.015, 1],
              }
            : { x: 0, y: 0, scale: 1 }
        }
        transition={{ duration: 0.22, ease: "easeInOut" }}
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
            className={`absolute left-0 right-0 top-1/2 h-[3px] -translate-y-full bg-gradient-to-r from-transparent via-cyan-200 to-transparent shadow-[0_0_32px_rgba(125,211,252,1)] transition-opacity duration-150 ${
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
            className={`absolute left-0 right-0 top-1/2 h-[3px] bg-gradient-to-r from-transparent via-cyan-200 to-transparent shadow-[0_0_32px_rgba(125,211,252,1)] transition-opacity duration-150 ${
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
