import React from "react";
import { FiArrowUpRight } from "react-icons/fi";
import userData from "@/constants/data";

export default function Experience() {
  return (
    <section className="editorial-wrap pb-12 pt-10 md:pb-20">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <h1 className="section-title">Experience.</h1>
          <p className="mt-4 text-sm leading-7 md:text-base">
            Two companies since 2019, mostly backend and applied ML.
          </p>
        </div>
        <a href={userData.resumeUrl} target="_blank" rel="noreferrer" className="text-link">
          Resume (PDF) <FiArrowUpRight />
        </a>
      </div>

      <div className="panel mt-10 px-5 md:px-10">
        {userData.experience.map((job) => (
          <article
            key={job.company}
            className="grid gap-8 border-t border-[var(--bdr)] py-9 first:border-t-0 md:grid-cols-[15rem_1fr] md:gap-12 md:py-12"
          >
            <header className="md:sticky md:top-8 md:self-start">
              <h2 className="text-2xl text-[var(--txt)] md:text-[26px]">
                <a href={job.companyLink} target="_blank" rel="noreferrer" className="transition hover:text-[var(--amber)]">
                  {job.company}
                </a>
              </h2>
              <p className="mt-2 text-xs text-[var(--txt-2)]">{job.period}</p>
              {/* Oldest role first; the last one is where they ended up */}
              <ol className="mt-5 space-y-1.5 text-xs text-[var(--txt-3)]">
                {job.roles.map((role) => (
                  <li key={role} className="last:font-semibold last:text-[var(--txt)]">
                    {role}
                  </li>
                ))}
              </ol>
            </header>

            <div className="space-y-10">
              {job.work.map((item) => (
                <section key={item.title}>
                  <h3 className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-base text-[var(--txt)] md:text-lg">
                    {item.title}
                    {item.year && (
                      <span className="text-xs font-normal tracking-normal text-[var(--txt-3)]">{item.year}</span>
                    )}
                  </h3>
                  <p className="mt-3 text-sm leading-7">{item.desc}</p>
                  {item.result && (
                    <p className="mt-2 text-sm font-semibold leading-7 text-[var(--txt)]">{item.result}</p>
                  )}
                  {item.stack && <p className="mt-3 text-xs text-[var(--txt-3)]">{item.stack}</p>}
                </section>
              ))}
            </div>
          </article>
        ))}

        <div className="grid gap-4 border-t border-[var(--bdr)] py-8 md:grid-cols-[15rem_1fr] md:gap-12">
          <h2 className="text-sm text-[var(--txt-2)]">Before that</h2>
          <ul className="space-y-2 text-sm text-[var(--txt-2)]">
            {userData.earlier.map((item) => (
              <li key={item.text} className="grid grid-cols-[3.5rem_1fr]">
                <span className="text-[var(--txt-3)]">{item.year}</span>
                {item.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
