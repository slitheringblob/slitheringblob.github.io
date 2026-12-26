import React from "react";
import Image from "next/image";
import { FiArrowUpRight } from "react-icons/fi";
import userData from "@/constants/data";

function Shot({ image, className = "", ...props }) {
  return <Image {...image} className={`shot ${className}`} {...props} />;
}

export default function Projects() {
  const { featuredProject: main, projects, smallProjects, socialLinks } = userData;

  return (
    <section className="editorial-wrap pb-12 pt-10 md:pb-20">
      <h1 className="section-title">Side projects.</h1>

      <article className="panel mt-10 p-4 md:p-6">
        {/* Column widths match the two aspect ratios, so both shots end up the same height */}
        <div className="grid gap-4 md:grid-cols-[1.6fr_0.5fr]">
          <Shot image={main.image} priority />
          <Shot image={main.phoneImage} className="hidden md:block" />
        </div>

        <div className="grid gap-8 px-1 pb-3 pt-7 md:grid-cols-[1.1fr_1fr] md:gap-12 md:px-3 md:pt-9">
          <div>
            <h2 className="flex items-baseline gap-4 text-3xl text-[var(--txt)] md:text-4xl">
              {main.title}
              <span className="text-xs font-normal tracking-normal text-[var(--txt-3)]">{main.year}</span>
            </h2>
            <p className="mt-4 text-sm leading-7 md:text-base md:leading-8">{main.summary}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={main.liveUrl} target="_blank" rel="noreferrer" className="button-primary">
                Open Nosk <FiArrowUpRight />
              </a>
              <a href={main.link} target="_blank" rel="noreferrer" className="button-secondary">
                Code
              </a>
            </div>
          </div>

          <div>
            <ul className="space-y-4 text-sm leading-7 text-[var(--txt-2)]">
              {main.details.map((detail) => (
                <li key={detail} className="border-t border-[var(--bdr)] pt-4 first:border-t-0 first:pt-0">
                  {detail}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-xs text-[var(--txt-3)]">{main.stack}</p>
          </div>
        </div>
      </article>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {projects.map((project) => (
          <article key={project.title} className="panel flex flex-col p-4 md:p-5">
            <Shot image={project.image} />
            <div className="flex flex-1 flex-col px-1 pb-1 pt-6">
              <h2 className="flex items-baseline gap-3 text-2xl text-[var(--txt)]">
                {project.title}
                <span className="text-xs font-normal tracking-normal text-[var(--txt-3)]">{project.year}</span>
              </h2>
              <p className="mt-3 flex-1 text-sm leading-7">{project.summary}</p>
              <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
                <p className="text-xs text-[var(--txt-3)]">{project.stack}</p>
                <a href={project.link} target="_blank" rel="noreferrer" className="text-link">
                  Code <FiArrowUpRight />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="panel mt-8 px-5 py-6 md:px-8">
        <h2 className="text-lg text-[var(--txt)]">Smaller things</h2>
        <ul className="mt-4">
          {smallProjects.map((project) => (
            <li key={project.title} className="border-t border-[var(--bdr)]">
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                className="group grid grid-cols-[3.5rem_1fr] gap-x-4 gap-y-1 py-4 text-sm md:grid-cols-[3.5rem_8rem_1fr_auto]"
              >
                <span className="text-[var(--txt-3)]">{project.year}</span>
                <span className="font-semibold text-[var(--txt)] transition group-hover:text-[var(--amber)]">
                  {project.title}
                </span>
                <span className="col-start-2 text-[var(--txt-2)] md:col-start-auto">{project.summary}</span>
                <span className="col-start-2 text-xs leading-5 text-[var(--txt-3)] md:col-start-auto">{project.stack}</span>
              </a>
            </li>
          ))}
        </ul>
        <a href={socialLinks.github} target="_blank" rel="noreferrer" className="text-link mt-4">
          Everything else is on GitHub <FiArrowUpRight />
        </a>
      </div>
    </section>
  );
}
