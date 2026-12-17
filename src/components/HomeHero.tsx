"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface HomeHeroProps {
  revealed: boolean;
}

export default function HomeHero({ revealed }: HomeHeroProps) {
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#030306]">
      {/* Mouse-reactive ambient spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
        style={{
          background: `radial-gradient(650px circle at ${mousePos.x}% ${mousePos.y}%, rgba(56, 189, 248, 0.11), transparent 65%)`,
        }}
      />

      {/* Subtle ambient deep-space nebula */}
      <div className="animate-nebula pointer-events-none absolute h-[520px] w-[520px] rounded-full bg-indigo-600/10 blur-[140px]" />

      {/* Subtle architectural grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Home Page Content */}
      <motion.div
        className="relative z-10 px-6 text-center"
        initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
        animate={
          revealed
            ? { opacity: 1, scale: 1, filter: "blur(0px)" }
            : { opacity: 0, scale: 0.9, filter: "blur(10px)" }
        }
        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: 0.12 }}
      >
        <h1 className="chrome-text text-5xl font-extrabold tracking-[0.12em] uppercase sm:text-7xl md:text-8xl drop-shadow-[0_0_45px_rgba(125,211,252,0.2)]">
          Mehul Sapra
        </h1>
      </motion.div>
    </main>
  );
}
