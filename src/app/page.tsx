"use client";

import React, { useState } from "react";
import IntroSequence from "@/components/IntroSequence";
import SpaceBackground from "@/components/SpaceBackground";
import HomeHero from "@/components/HomeHero";
import BioSection from "@/components/BioSection";

export default function Page() {
  const [revealed, setRevealed] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  return (
    <div className="relative min-h-screen w-full bg-[#020205]">
      {/* Persistent Live Animated Space Background */}
      <SpaceBackground />

      {/* Main Scrollable Content */}
      <main className="relative z-10">
        <HomeHero revealed={revealed} />
        <BioSection />
      </main>

      {/* Shooting Star Intro Overlay */}
      {!introDone && (
        <IntroSequence
          onSplitStart={() => setRevealed(true)}
          onComplete={() => setIntroDone(true)}
        />
      )}
    </div>
  );
}
