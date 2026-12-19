"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0, y: 70, scale: 0.97, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.85,
      ease: [0.16, 1, 0.3, 1] as const,
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

const highlights = [
  { label: "DEGREE", value: "B.Tech AI · Amity Noida" },
  { label: "LEADERSHIP", value: "Tech Head · ACPC" },
  { label: "EXPERIENCE", value: "Ex-Intern · Quadragen" },
];

export default function BioSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="about"
      className="relative z-10 flex min-h-screen w-full items-center justify-center px-6 py-24 sm:px-10 md:px-16"
    >
      <motion.div
        className="relative w-full max-w-6xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#040712]/70 p-8 shadow-[0_24px_90px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-12 md:p-16"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.22 }}
      >
        {/* Subtle top edge cyan light reflection */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/45 to-transparent" />

        {/* Subtle ambient corner glow */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-[100px]" />

        {/* Section Eyebrow & Heading */}
        <motion.div variants={itemVariants}>
          <div className="font-mono-tech mb-4 flex items-center gap-3 text-xs tracking-[0.28em] text-cyan-300/80">
            <span className="h-[1px] w-8 bg-cyan-400/70" />
            <span>01 // ABOUT</span>
          </div>

          <h2 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
            <span className="chrome-text">Engineering</span>{" "}
            <span className="font-editorial font-normal italic tracking-normal text-cyan-300 drop-shadow-[0_0_24px_rgba(103,232,249,0.35)]">
              with intent.
            </span>
          </h2>

          <div className="mt-5 h-[2px] w-20 rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-transparent" />

          <p className="font-quote mt-6 max-w-3xl text-lg leading-relaxed text-slate-200/95 sm:text-xl">
            I&apos;m a B.Tech Artificial Intelligence student at Amity
            University, Noida, building full-stack products, enterprise data
            pipelines, and autonomous driving simulations.
          </p>
        </motion.div>

        {/* Two-Column Content: Portrait + Narrative */}
        <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Framed Portrait & Quick Metadata */}
          <motion.div variants={itemVariants} className="lg:col-span-5">
            <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#070b18] p-2 shadow-[0_0_50px_rgba(56,189,248,0.08)]">
              {/* Subtle corner telemetry ticks */}
              <span className="pointer-events-none absolute left-2 top-2 z-20 h-3 w-3 border-l-2 border-t-2 border-cyan-300/70" />
              <span className="pointer-events-none absolute right-2 top-2 z-20 h-3 w-3 border-r-2 border-t-2 border-cyan-300/70" />
              <span className="pointer-events-none absolute bottom-2 left-2 z-20 h-3 w-3 border-b-2 border-l-2 border-cyan-300/70" />
              <span className="pointer-events-none absolute bottom-2 right-2 z-20 h-3 w-3 border-b-2 border-r-2 border-cyan-300/70" />

              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#0a0f1f]">
                {!imgError ? (
                  <img
                    src="/profile.jpeg"
                    alt="Mehul Sapra"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="font-mono-tech flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center text-xs tracking-widest text-slate-400">
                    <span className="text-cyan-300/80">PHOTO PLACEHOLDER</span>
                    <span className="text-[11px] text-slate-500">
                      Add your image at public/profile.jpeg
                    </span>
                  </div>
                )}

                {/* Subtle bottom gradient blend */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#040712]/80 via-transparent to-transparent" />
              </div>
            </div>

            {/* Compact Telemetry Strip under Photo */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {highlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5"
                >
                  <div className="font-mono-tech text-[10px] tracking-[0.22em] text-cyan-300/75">
                    {item.label}
                  </div>
                  <div className="font-quote mt-0.5 text-xs font-medium text-slate-200">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Narrative Story */}
          <div className="font-quote flex flex-col justify-center space-y-6 text-base leading-relaxed text-slate-300 sm:text-lg lg:col-span-7 lg:pt-2">
            <motion.p variants={itemVariants}>
              Most of what I build starts with a hard engineering edge case. In
              my recent autonomous driving research, I ran{" "}
              <span className="font-medium text-white">
                2,000 CARLA highway simulations
              </span>{" "}
              to design polynomial steering extrapolation and dual-directional
              smart AEB—keeping vehicles steady even when lane markers disappear
              mid-curve.
            </motion.p>

            <motion.p variants={itemVariants}>
              Outside of research, I ship full-stack software end-to-end with{" "}
              <span className="font-medium text-white">
                Next.js, TypeScript, and Supabase
              </span>
              . From automated student timetable sync and passwordless
              authentication to real-time CanSat telemetry dashboards and live
              booking platforms, I focus on building systems that hold up in
              production.
            </motion.p>

            <motion.p variants={itemVariants} className="text-slate-400">
              On campus, I serve as{" "}
              <span className="font-medium text-slate-200">
                Tech Head at the Amity Competitive Programming Club
              </span>
              , architecting our web platforms and running algorithmic contests.
              Previously, I interned at{" "}
              <span className="font-medium text-slate-200">
                Quadragen Solutions
              </span>{" "}
              working with SQL and PL/SQL—building structured ETL pipelines and
              enterprise reporting workflows.
            </motion.p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
