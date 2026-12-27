import React from "react";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import userData from "@/constants/data";

export default function About() {
  const { hero, stack } = userData;

  return (
    <section className="editorial-wrap pt-14 md:pt-24">
      <h1 className="max-w-4xl text-[clamp(34px,5.6vw,68px)] leading-[1] tracking-[-0.055em] text-[var(--txt)]">
        {hero.title}<span className="cursor" aria-hidden="true"></span>
      </h1>

      <div className="ruled mt-16 py-10 md:mt-28 md:py-12">
        <h2 className="ruled-label">Now</h2>
        <div className="max-w-xl">
          <p className="text-xl font-bold leading-snug tracking-[-0.04em] text-[var(--txt)] md:text-2xl">{hero.currentRole}</p>
          <p className="mt-4 text-sm leading-7 md:text-[15px] md:leading-8">{hero.currentSummary}</p>
          <div className="mt-6 flex flex-wrap gap-x-7 gap-y-4">
            <Link href="/experience" className="text-link">
              All my work <FiArrowRight />
            </Link>
            <a href={hero.currentRoleUrl} target="_blank" rel="noreferrer" className="text-link">
              Visit thinkbridge <FiArrowUpRight />
            </a>
          </div>
        </div>
      </div>

      <div className="ruled py-10 md:py-12">
        <h2 className="ruled-label">Stack</h2>
        <p className="max-w-xl text-base leading-8 text-[var(--txt)] md:text-lg md:leading-9">{stack.join(", ")}</p>
      </div>
    </section>
  );
}
