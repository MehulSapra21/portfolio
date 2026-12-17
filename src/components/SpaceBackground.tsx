"use client";

import React, { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  z: number; // depth layer (0.2 to 1.0)
  r: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  color: string;
}

interface ThrusterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
  color: string;
}

interface Spaceship {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  depth: number;
  variant: "interceptor" | "cruiser";
  engineHue: number;
  blinkOffset: number;
  trail: { x: number; y: number }[];
}

interface AmbientMeteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  alpha: number;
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

    // Smooth mouse parallax tracking
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = (e.clientX / width - 0.5) * 2;
      mouse.targetY = (e.clientY / height - 0.5) * 2;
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

    // 1. Multi-layer starfield with realistic star temperatures
    const starColors = ["#ffffff", "#e0f2fe", "#bae6fd", "#fef3c7", "#ddd6fe"];
    const stars: Star[] = Array.from({ length: 240 }, () => {
      const z = Math.random() * 0.85 + 0.15;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        r: (Math.random() * 1.4 + 0.35) * z,
        baseAlpha: (Math.random() * 0.65 + 0.25) * z,
        twinkleSpeed: Math.random() * 0.0025 + 0.0008,
        twinkleOffset: Math.random() * Math.PI * 2,
        color: starColors[Math.floor(Math.random() * starColors.length)],
      };
    });

    // 2. Spaceship spawner
    const createSpaceship = (randomStart = false): Spaceship => {
      const goingRight = Math.random() > 0.35;
      const depth = Math.random() * 0.75 + 0.35; // 0.35 (far) to 1.1 (near)
      const speed = (Math.random() * 1.15 + 0.55) * depth;
      const angleOffset = (Math.random() - 0.5) * 0.26;
      const vx = (goingRight ? 1 : -1) * speed;
      const vy = Math.sin(angleOffset) * speed;

      const x = randomStart
        ? Math.random() * width
        : goingRight
          ? -120
          : width + 120;
      // Keep ships mostly in the mid-to-lower cosmos so the top header stays clean
      const y = height * (0.28 + Math.random() * 0.62);

      return {
        x,
        y,
        vx,
        vy,
        scale: depth * (Math.random() * 0.45 + 0.75),
        depth,
        variant: Math.random() > 0.45 ? "interceptor" : "cruiser",
        engineHue: Math.random() > 0.3 ? 195 : 218,
        blinkOffset: Math.random() * Math.PI * 2,
        trail: [],
      };
    };

    const spaceships: Spaceship[] = Array.from({ length: 6 }, () =>
      createSpaceship(true)
    );
    const thrusterParticles: ThrusterParticle[] = [];
    const meteors: AmbientMeteor[] = [];
    let lastMeteorTime = performance.now();

    // Draw sleek sci-fi spacecraft
    const drawSpaceship = (
      ship: Spaceship,
      px: number,
      py: number,
      now: number
    ) => {
      const angle = Math.atan2(ship.vy, ship.vx);

      // Draw glowing ion wake trail
      if (ship.trail.length > 2) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = 1; i < ship.trail.length; i++) {
          const ratio = i / ship.trail.length;
          const prev = ship.trail[i - 1];
          const curr = ship.trail[i];

          ctx.beginPath();
          ctx.moveTo(prev.x + px, prev.y + py);
          ctx.lineTo(curr.x + px, curr.y + py);
          ctx.strokeStyle = `hsla(${ship.engineHue}, 95%, 68%, ${ratio * 0.42 * ship.depth})`;
          ctx.lineWidth = ratio * 4.5 * ship.scale;
          ctx.lineCap = "round";
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.translate(ship.x + px, ship.y + py);
      ctx.rotate(angle);
      ctx.scale(ship.scale, ship.scale);

      const flicker = 0.85 + Math.sin(now * 0.04 + ship.blinkOffset) * 0.15;

      // Engine plasma glow
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const engineX = ship.variant === "cruiser" ? -24 : -15;
      const engineGlow = ctx.createRadialGradient(
        engineX,
        0,
        0,
        engineX,
        0,
        22 * flicker
      );
      engineGlow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      engineGlow.addColorStop(0.3, `hsla(${ship.engineHue}, 100%, 70%, 0.75)`);
      engineGlow.addColorStop(1, `hsla(${ship.engineHue}, 100%, 55%, 0)`);
      ctx.fillStyle = engineGlow;
      ctx.beginPath();
      ctx.arc(engineX, 0, 22 * flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (ship.variant === "interceptor") {
        // Sleek delta-wing starfighter hull
        const hullGrad = ctx.createLinearGradient(-16, -12, 22, 12);
        hullGrad.addColorStop(0, "#334155");
        hullGrad.addColorStop(0.5, "#94a3b8");
        hullGrad.addColorStop(1, "#e2e8f0");

        ctx.fillStyle = hullGrad;
        ctx.beginPath();
        ctx.moveTo(22, 0); // nose
        ctx.lineTo(-4, -5);
        ctx.lineTo(-14, -14); // left swept wing
        ctx.lineTo(-10, -3);
        ctx.lineTo(-15, 0); // tail center
        ctx.lineTo(-10, 3);
        ctx.lineTo(-14, 14); // right swept wing
        ctx.lineTo(-4, 5);
        ctx.closePath();
        ctx.fill();

        // Subtle hull edge highlight
        ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
        ctx.lineWidth = 0.75;
        ctx.stroke();

        // Glowing cockpit canopy
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.ellipse(5, 0, 5.5, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Blinking wingtip navigation beacons
        const blink = Math.sin(now * 0.006 + ship.blinkOffset) > 0.45;
        if (blink) {
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(-13, -13, 1.4, 0, Math.PI * 2);
          ctx.arc(-13, 13, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Heavy deep-space cruiser silhouette
        const hullGrad = ctx.createLinearGradient(-24, -8, 28, 8);
        hullGrad.addColorStop(0, "#1e293b");
        hullGrad.addColorStop(0.5, "#64748b");
        hullGrad.addColorStop(1, "#cbd5e1");

        ctx.fillStyle = hullGrad;
        ctx.beginPath();
        ctx.moveTo(28, 0);
        ctx.lineTo(14, -5);
        ctx.lineTo(-12, -8);
        ctx.lineTo(-24, -5);
        ctx.lineTo(-22, 0);
        ctx.lineTo(-24, 5);
        ctx.lineTo(-12, 8);
        ctx.lineTo(14, 5);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Bridge & hull window lights
        ctx.fillStyle = "rgba(186, 230, 253, 0.9)";
        ctx.fillRect(6, -1.2, 6, 2.4);
        ctx.fillRect(-4, -1, 3, 2);
        ctx.fillRect(-11, -1, 3, 2);

        // Dual engine nozzles
        ctx.fillStyle = "#e0f2fe";
        ctx.fillRect(-25, -4, 3, 2.2);
        ctx.fillRect(-25, 1.8, 3, 2.2);
      }

      ctx.restore();
    };

    // Draw distant ringed planet with atmospheric cyan rim light
    const drawDistantPlanet = (px: number, py: number) => {
      const planetX = width * 0.82 + px * 0.35;
      const planetY = height * 0.68 + py * 0.35;
      const radius = Math.min(width, height) * 0.13;

      ctx.save();

      // Atmospheric outer glow
      const atmoGrad = ctx.createRadialGradient(
        planetX - radius * 0.25,
        planetY - radius * 0.25,
        radius * 0.8,
        planetX,
        planetY,
        radius * 1.55
      );
      atmoGrad.addColorStop(0, "rgba(56, 189, 248, 0.16)");
      atmoGrad.addColorStop(0.5, "rgba(99, 102, 241, 0.06)");
      atmoGrad.addColorStop(1, "rgba(3, 3, 6, 0)");
      ctx.fillStyle = atmoGrad;
      ctx.beginPath();
      ctx.arc(planetX, planetY, radius * 1.55, 0, Math.PI * 2);
      ctx.fill();

      // Back half of planetary ring
      ctx.save();
      ctx.translate(planetX, planetY);
      ctx.rotate(-0.32);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
      ctx.lineWidth = Math.max(radius * 0.08, 4);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.95, radius * 0.34, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Planet sphere body (dark side with crescent rim light)
      const bodyGrad = ctx.createRadialGradient(
        planetX - radius * 0.45,
        planetY - radius * 0.45,
        radius * 0.1,
        planetX,
        planetY,
        radius
      );
      bodyGrad.addColorStop(0, "#1e293b");
      bodyGrad.addColorStop(0.45, "#0b1120");
      bodyGrad.addColorStop(0.92, "#03050a");
      bodyGrad.addColorStop(1, "rgba(125, 211, 252, 0.35)");

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(planetX, planetY, radius, 0, Math.PI * 2);
      ctx.fill();

      // Front half of planetary ring
      ctx.save();
      ctx.translate(planetX, planetY);
      ctx.rotate(-0.32);
      ctx.strokeStyle = "rgba(186, 230, 253, 0.22)";
      ctx.lineWidth = Math.max(radius * 0.075, 3.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.95, radius * 0.34, 0, 0, Math.PI);
      ctx.stroke();

      ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 2.18, radius * 0.38, 0, 0, Math.PI);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    };

    const render = (now: number) => {
      // Smoothly interpolate mouse parallax
      mouse.x += (mouse.targetX - mouse.x) * 0.04;
      mouse.y += (mouse.targetY - mouse.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      // 1. Deep-space background gradient
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.2,
        0,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.9
      );
      bgGrad.addColorStop(0, "#070b18");
      bgGrad.addColorStop(0.5, "#04050c");
      bgGrad.addColorStop(1, "#020205");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Drifting Nebula clouds
      const nebulaShiftX = Math.sin(now * 0.00025) * 40 - mouse.x * 22;
      const nebulaShiftY = Math.cos(now * 0.0002) * 30 - mouse.y * 18;

      const neb1 = ctx.createRadialGradient(
        width * 0.22 + nebulaShiftX,
        height * 0.55 + nebulaShiftY,
        0,
        width * 0.22 + nebulaShiftX,
        height * 0.55 + nebulaShiftY,
        width * 0.42
      );
      neb1.addColorStop(0, "rgba(56, 189, 248, 0.09)");
      neb1.addColorStop(0.5, "rgba(79, 70, 229, 0.05)");
      neb1.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, width, height);

      const neb2 = ctx.createRadialGradient(
        width * 0.78 - nebulaShiftX * 0.8,
        height * 0.35 - nebulaShiftY * 0.8,
        0,
        width * 0.78 - nebulaShiftX * 0.8,
        height * 0.35 - nebulaShiftY * 0.8,
        width * 0.38
      );
      neb2.addColorStop(0, "rgba(139, 92, 246, 0.08)");
      neb2.addColorStop(0.5, "rgba(14, 165, 233, 0.04)");
      neb2.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, width, height);

      // 3. Multi-layer parallax twinkling stars
      for (const s of stars) {
        // Gentle cosmic drift
        s.x -= 0.06 * s.z;
        if (s.x < -10) s.x = width + 10;

        const px = s.x - mouse.x * 28 * s.z;
        const py = s.y - mouse.y * 28 * s.z;
        const twinkle =
          0.55 + 0.45 * Math.sin(now * s.twinkleSpeed + s.twinkleOffset);

        ctx.globalAlpha = s.baseAlpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 4. Distant ringed planet
      drawDistantPlanet(-mouse.x * 30, -mouse.y * 30);

      // 5. Occasional ambient shooting stars
      if (now - lastMeteorTime > 3800 + Math.random() * 3500) {
        lastMeteorTime = now;
        const fromLeft = Math.random() > 0.5;
        meteors.push({
          x: fromLeft ? Math.random() * width * 0.4 : width * (0.6 + Math.random() * 0.4),
          y: Math.random() * height * 0.35,
          vx: (fromLeft ? 1 : -1) * (Math.random() * 7 + 8),
          vy: Math.random() * 4 + 3,
          length: Math.random() * 75 + 55,
          alpha: 0.9,
        });
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.alpha -= 0.016;

        if (m.alpha <= 0) {
          meteors.splice(i, 1);
          continue;
        }

        const speed = Math.hypot(m.vx, m.vy);
        const tailX = m.x - (m.vx / speed) * m.length;
        const tailY = m.y - (m.vy / speed) * m.length;

        const mGrad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        mGrad.addColorStop(0, `rgba(255, 255, 255, ${m.alpha})`);
        mGrad.addColorStop(0.3, `rgba(125, 211, 252, ${m.alpha * 0.7})`);
        mGrad.addColorStop(1, "rgba(125, 211, 252, 0)");

        ctx.strokeStyle = mGrad;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }
      ctx.restore();

      // 6. Update & draw animated spaceships
      for (let i = 0; i < spaceships.length; i++) {
        const ship = spaceships[i];
        ship.x += ship.vx;
        ship.y += ship.vy;

        // Record engine trail behind ship
        const angle = Math.atan2(ship.vy, ship.vx);
        const tailOffset = (ship.variant === "cruiser" ? -24 : -15) * ship.scale;
        const engineWorldX = ship.x + Math.cos(angle) * tailOffset;
        const engineWorldY = ship.y + Math.sin(angle) * tailOffset;

        ship.trail.push({ x: engineWorldX, y: engineWorldY });
        if (ship.trail.length > 26) ship.trail.shift();

        // Spawn subtle ion exhaust particles
        if (Math.random() < 0.45) {
          thrusterParticles.push({
            x: engineWorldX,
            y: engineWorldY,
            vx: -ship.vx * 0.25 + (Math.random() - 0.5) * 0.35,
            vy: -ship.vy * 0.25 + (Math.random() - 0.5) * 0.35,
            alpha: 0.65 * ship.depth,
            size: (Math.random() * 1.6 + 0.6) * ship.scale,
            color: `hsl(${ship.engineHue}, 95%, 75%)`,
          });
        }

        const parallaxX = -mouse.x * 45 * ship.depth;
        const parallaxY = -mouse.y * 45 * ship.depth;
        drawSpaceship(ship, parallaxX, parallaxY, now);

        // Respawn ship when it exits the viewport
        if (
          ship.x < -180 ||
          ship.x > width + 180 ||
          ship.y < -140 ||
          ship.y > height + 140
        ) {
          spaceships[i] = createSpaceship(false);
        }
      }

      // 7. Update & draw ion thruster exhaust particles
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = thrusterParticles.length - 1; i >= 0; i--) {
        const p = thrusterParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.022;

        if (p.alpha <= 0) {
          thrusterParticles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x - mouse.x * 30, p.y - mouse.y * 30, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
