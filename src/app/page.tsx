"use client";

import React, { useState } from "react";
import IntroSequence from "@/components/IntroSequence";
import HomeHero from "@/components/HomeHero";

export default function Page() {
  const [revealed, setRevealed] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  return (
    <div className="relative min-h-screen w-full bg-[#030306]">
      <HomeHero revealed={revealed} />
      {!introDone && (
        <IntroSequence
          onSplitStart={() => setRevealed(true)}
          onComplete={() => setIntroDone(true)}
        />
      )}
    </div>
  );
}
