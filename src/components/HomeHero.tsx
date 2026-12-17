"use client";

import React from "react";
import { motion } from "framer-motion";
import SpaceBackground from "./SpaceBackground";

interface HomeHeroProps {
  revealed: boolean;
}

export default function HomeHero({ revealed }: HomeHeroProps) {
  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-start overflow-hidden bg-[#020205] pt-20 sm:pt-24 md:pt-28">
      {/* Live Animated Space Canvas (Stars, Nebulae, Ringed Planet, Spaceships) */}
      <SpaceBackground />

      {/* Subtle top vignette for crisp text readability */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[1] h-72"
        style={{
          background:
            "linear-gradient(180deg, rgba(2,2,5,0.72) 0%, rgba(2,2,5,0.28) 60%, rgba(2,2,5,0) 100%)",
        }}
      />

      {/* Top Hero Header */}
      <motion.header
        className="relative z-10 flex max-w-4xl flex-col items-center px-6 text-center"
        initial={{ opacity: 0, y: -18, filter: "blur(10px)" }}
        animate={
          revealed
            ? { opacity: 1, y: 0, filter: "blur(0px)" }
            : { opacity: 0, y: -18, filter: "blur(10px)" }
        }
        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
      >
        <h1 className="chrome-text text-5xl font-extrabold tracking-[0.12em] uppercase sm:text-7xl md:text-8xl drop-shadow-[0_0_45px_rgba(125,211,252,0.22)]">
          Mehul Sapra
        </h1>

        <motion.p
          className="font-quote mt-5 max-w-2xl text-lg font-normal leading-relaxed tracking-tight text-slate-200/90 sm:mt-6 sm:text-2xl md:text-[1.7rem] drop-shadow-[0_2px_18px_rgba(0,0,0,0.85)]"
          initial={{ opacity: 0, y: 12 }}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.32 }}
        >
          I build full-stack applications, AI systems,
          <br className="hidden sm:inline" /> and autonomous simulations.
        </motion.p>
      </motion.header>
    </main>
  );
}
