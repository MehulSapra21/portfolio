"use client";

import React, { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  z: number; // 0.15 (far) to 1.0 (near)
  r: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  color: string;
  hasFlare: boolean;
}

interface AmbientMeteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  alpha: number;
  maxAlpha: number;
}

interface OrbitalNode {
  orbitIndex: number;
  angle: number;
  speed: number;
  size: number;
}

export default function SpaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    // Smooth mouse tracking for parallax + interactive constellations
    const mouse = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      px: -1000,
      py: -1000,
      active: false,
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = (e.clientX / width - 0.5) * 2;
      mouse.targetY = (e.clientY / height - 0.5) * 2;
      mouse.px = e.clientX;
      mouse.py = e.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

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
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    // 1. Multi-layer astrophotography starfield
    const starColors = [
      "#ffffff",
      "#f0f9ff",
      "#bae6fd",
      "#e0e7ff",
      "#fef3c7",
    ];

    const stars: Star[] = Array.from({ length: 260 }, () => {
      const z = Math.random() * 0.85 + 0.15;
      const isHeroStar = z > 0.86 && Math.random() < 0.16;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        r: isHeroStar ? Math.random() * 1.1 + 1.4 : (Math.random() * 1.2 + 0.3) * z,
        baseAlpha: isHeroStar ? 0.92 : (Math.random() * 0.65 + 0.2) * z,
        twinkleSpeed: Math.random() * 0.0022 + 0.0006,
        twinkleOffset: Math.random() * Math.PI * 2,
        color: starColors[Math.floor(Math.random() * starColors.length)],
        hasFlare: isHeroStar,
      };
    });

    // 2. Precision orbital nodes gliding along faint observatory arcs
    const orbitalNodes: OrbitalNode[] = [
      { orbitIndex: 0, angle: -0.7, speed: 0.00018, size: 2.0 },
      { orbitIndex: 1, angle: 2.4, speed: -0.00013, size: 2.2 },
      { orbitIndex: 2, angle: -2.1, speed: 0.00009, size: 1.8 },
    ];

    const meteors: AmbientMeteor[] = [];
    let lastMeteorTime = performance.now();

    // Subtle 4-point JWST-style diffraction flare for bright hero stars
    const drawStarFlare = (x: number, y: number, radius: number, alpha: number) => {
      const len = radius * 7.5;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // Soft halo
      const halo = ctx.createRadialGradient(x, y, 0, x, y, radius * 4.5);
      halo.addColorStop(0, `rgba(224, 242, 254, ${alpha * 0.65})`);
      halo.addColorStop(0.5, `rgba(56, 189, 248, ${alpha * 0.2})`);
      halo.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, radius * 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Horizontal spike
      const hGrad = ctx.createLinearGradient(x - len, y, x + len, y);
      hGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
      hGrad.addColorStop(0.5, `rgba(224, 242, 254, ${alpha * 0.75})`);
      hGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.strokeStyle = hGrad;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x - len, y);
      ctx.lineTo(x + len, y);
      ctx.stroke();

      // Vertical spike
      const vGrad = ctx.createLinearGradient(x, y - len * 0.75, x, y + len * 0.75);
      vGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
      vGrad.addColorStop(0.5, `rgba(224, 242, 254, ${alpha * 0.75})`);
      vGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.strokeStyle = vGrad;
      ctx.beginPath();
      ctx.moveTo(x, y - len * 0.75);
      ctx.lineTo(x, y + len * 0.75);
      ctx.stroke();

      ctx.restore();
    };

    const render = (now: number) => {
      mouse.x += (mouse.targetX - mouse.x) * 0.035;
      mouse.y += (mouse.targetY - mouse.y) * 0.035;

      ctx.clearRect(0, 0, width, height);

      // 1. Deep midnight-cosmos base gradient
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.15,
        0,
        width * 0.5,
        height * 0.55,
        Math.max(width, height) * 0.95
      );
      bgGrad.addColorStop(0, "#080d1d");
      bgGrad.addColorStop(0.45, "#040610");
      bgGrad.addColorStop(1, "#020205");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Volumetric drifting nebulae (deep indigo, cyan, subtle slate-violet)
      const driftX = Math.sin(now * 0.00018) * 55 - mouse.x * 24;
      const driftY = Math.cos(now * 0.00015) * 35 - mouse.y * 18;

      const neb1 = ctx.createRadialGradient(
        width * 0.2 + driftX,
        height * 0.48 + driftY,
        0,
        width * 0.2 + driftX,
        height * 0.48 + driftY,
        width * 0.46
      );
      neb1.addColorStop(0, "rgba(56, 189, 248, 0.085)");
      neb1.addColorStop(0.45, "rgba(37, 99, 235, 0.045)");
      neb1.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, width, height);

      const neb2 = ctx.createRadialGradient(
        width * 0.8 - driftX * 0.85,
        height * 0.32 - driftY * 0.75,
        0,
        width * 0.8 - driftX * 0.85,
        height * 0.32 - driftY * 0.75,
        width * 0.42
      );
      neb2.addColorStop(0, "rgba(129, 140, 248, 0.08)");
      neb2.addColorStop(0.5, "rgba(99, 102, 241, 0.035)");
      neb2.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, width, height);

      // 3. Precision Orbital Telemetry Rings (subtle architectural space geometry)
      const orbitCenterX = width * 0.5 - mouse.x * 16;
      const orbitCenterY = height * 1.18 - mouse.y * 12;
      const baseRadius = Math.max(width, height) * 0.58;
      const orbitRadii = [baseRadius * 0.74, baseRadius * 0.96, baseRadius * 1.2];

      ctx.save();
      orbitRadii.forEach((radius, idx) => {
        ctx.beginPath();
        ctx.arc(orbitCenterX, orbitCenterY, radius, 0, Math.PI * 2);
        ctx.strokeStyle =
          idx === 1
            ? "rgba(125, 211, 252, 0.065)"
            : "rgba(148, 163, 184, 0.04)";
        ctx.lineWidth = 1;
        if (idx === 2) {
          ctx.setLineDash([4, 14]);
        } else {
          ctx.setLineDash([]);
        }
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Gliding micro-satellites on the orbital rings
      for (const node of orbitalNodes) {
        node.angle += node.speed;
        const r = orbitRadii[node.orbitIndex];
        const nx = orbitCenterX + Math.cos(node.angle) * r;
        const ny = orbitCenterY + Math.sin(node.angle) * r;

        if (nx > -40 && nx < width + 40 && ny > -40 && ny < height + 40) {
          const glow = ctx.createRadialGradient(nx, ny, 0, nx, ny, 14);
          glow.addColorStop(0, "rgba(224, 242, 254, 0.85)");
          glow.addColorStop(0.35, "rgba(56, 189, 248, 0.35)");
          glow.addColorStop(1, "rgba(56, 189, 248, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(nx, ny, 14, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(nx, ny, node.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 4. Orbital Atmospheric Horizon Glow at bottom edge (sleek ISS sunrise feel)
      const horizonY = height * 1.62 - mouse.y * 10;
      const horizonR = Math.max(width * 0.92, height * 0.95);

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const horizonGlow = ctx.createRadialGradient(
        width * 0.5 - mouse.x * 12,
        horizonY,
        horizonR * 0.72,
        width * 0.5 - mouse.x * 12,
        horizonY,
        horizonR * 1.08
      );
      horizonGlow.addColorStop(0, "rgba(0, 0, 0, 0)");
      horizonGlow.addColorStop(0.62, "rgba(14, 165, 233, 0.04)");
      horizonGlow.addColorStop(0.84, "rgba(56, 189, 248, 0.14)");
      horizonGlow.addColorStop(0.93, "rgba(186, 230, 253, 0.18)");
      horizonGlow.addColorStop(1, "rgba(56, 189, 248, 0)");

      ctx.fillStyle = horizonGlow;
      ctx.beginPath();
      ctx.arc(width * 0.5 - mouse.x * 12, horizonY, horizonR * 1.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtle dark planetary limb mask to sharpen the bottom horizon arc
      ctx.fillStyle = "#020308";
      ctx.beginPath();
      ctx.arc(width * 0.5 - mouse.x * 12, horizonY, horizonR * 0.89, 0, Math.PI * 2);
      ctx.fill();

      // 5. Render stars & collect foreground stars for cursor constellations
      const visibleNearStars: { x: number; y: number }[] = [];

      for (const s of stars) {
        s.x -= 0.045 * s.z;
        s.y -= 0.012 * s.z;
        if (s.x < -10) s.x = width + 10;
        if (s.y < -10) s.y = height + 10;

        const px = s.x - mouse.x * 32 * s.z;
        const py = s.y - mouse.y * 32 * s.z;
        const twinkle =
          0.55 + 0.45 * Math.sin(now * s.twinkleSpeed + s.twinkleOffset);
        const alpha = s.baseAlpha * twinkle;

        if (s.hasFlare) {
          drawStarFlare(px, py, s.r, alpha);
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (mouse.active && s.z > 0.55) {
          const distToMouse = Math.hypot(px - mouse.px, py - mouse.py);
          if (distToMouse < 200) {
            visibleNearStars.push({ x: px, y: py });
          }
        }
      }
      ctx.globalAlpha = 1;

      // 6. Interactive Constellation Mesh near cursor
      if (mouse.active && visibleNearStars.length > 1) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // Soft ambient cursor glow
        const cursorGlow = ctx.createRadialGradient(
          mouse.px,
          mouse.py,
          0,
          mouse.px,
          mouse.py,
          210
        );
        cursorGlow.addColorStop(0, "rgba(56, 189, 248, 0.06)");
        cursorGlow.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = cursorGlow;
        ctx.beginPath();
        ctx.arc(mouse.px, mouse.py, 210, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < visibleNearStars.length; i++) {
          const a = visibleNearStars[i];
          const distA = Math.hypot(a.x - mouse.px, a.y - mouse.py);

          for (let j = i + 1; j < visibleNearStars.length; j++) {
            const b = visibleNearStars[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < 135) {
              const distB = Math.hypot(b.x - mouse.px, b.y - mouse.py);
              const mouseFade = 1 - Math.max(distA, distB) / 200;
              const lineAlpha = (1 - dist / 135) * mouseFade * 0.32;

              if (lineAlpha > 0.01) {
                ctx.strokeStyle = `rgba(125, 211, 252, ${lineAlpha})`;
                ctx.lineWidth = 0.75;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
              }
            }
          }
        }
        ctx.restore();
      }

      // 7. Delicate, occasional ambient shooting stars
      if (now - lastMeteorTime > 4200 + Math.random() * 4000) {
        lastMeteorTime = now;
        const fromRight = Math.random() > 0.35;
        meteors.push({
          x: fromRight
            ? width * (0.55 + Math.random() * 0.42)
            : width * (0.05 + Math.random() * 0.4),
          y: Math.random() * height * 0.38,
          vx: (fromRight ? -1 : 1) * (Math.random() * 6 + 9),
          vy: Math.random() * 3.5 + 2.8,
          length: Math.random() * 90 + 70,
          alpha: 0.85,
          maxAlpha: 0.85,
        });
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.alpha -= 0.014;

        if (m.alpha <= 0) {
          meteors.splice(i, 1);
          continue;
        }

        const speed = Math.hypot(m.vx, m.vy);
        const tailX = m.x - (m.vx / speed) * m.length;
        const tailY = m.y - (m.vy / speed) * m.length;

        const mGrad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        mGrad.addColorStop(0, `rgba(255, 255, 255, ${m.alpha})`);
        mGrad.addColorStop(0.25, `rgba(186, 230, 253, ${m.alpha * 0.65})`);
        mGrad.addColorStop(1, "rgba(56, 189, 248, 0)");

        ctx.strokeStyle = mGrad;
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Tiny bright head
        ctx.fillStyle = `rgba(255, 255, 255, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
