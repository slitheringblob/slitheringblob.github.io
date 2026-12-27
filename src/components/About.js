import React from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import userData from "@/constants/data";

export default function About() {
  const { hero } = userData;

  return (
    <section className="editorial-wrap pt-16 text-center md:pt-28">
      <h1 className="mx-auto max-w-5xl text-[clamp(34px,5.6vw,68px)] leading-[1] tracking-[-0.055em] text-[var(--txt)]">
        {hero.title}<span className="cursor" aria-hidden="true"></span>
      </h1>

      <div className="ruled is-centred mt-16 py-10 md:mt-28 md:py-14">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-xl leading-snug text-[var(--txt)] md:text-2xl">
            {hero.currentRole} at{" "}
            <a href={hero.currentCompanyUrl} target="_blank" rel="noreferrer" className="company-link">
              {hero.currentCompany}
            </a>
          </h2>
          <p className="mt-4 [text-wrap:balance] text-sm leading-7 md:text-[15px] md:leading-8">{hero.currentSummary}</p>
          <Link href="/experience" className="text-link mt-6">
            All my work <FiArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
