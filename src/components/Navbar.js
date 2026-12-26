import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useTheme } from "next-themes";
import { FiArrowUpRight, FiMoon, FiSun } from "react-icons/fi";
import userData from "@/constants/data";

const navigation = [
  { href: "/", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/experience", label: "Experience" },
];

export default function Navbar() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? theme !== "light" : true;

  return (
    <header className="editorial-wrap pt-6 md:pt-8">
      <div className="panel ambient-border px-5 py-4 md:px-8 md:py-5">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1">
            <Link href="/" className="group inline-flex w-fit items-center gap-3">
              <div className="relative h-11 w-11 overflow-hidden rounded-full border border-[var(--bdr)] bg-[var(--surface-2)]">
                <Image
                  src={userData.avatarUrl}
                  alt={userData.name}
                  fill
                  className="object-cover"
                  sizes="44px"
                  priority
                />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl text-[var(--txt)]">
                  {userData.name}<span className="cursor" aria-hidden="true"></span>
                </h1>
                <p className="max-w-md text-xs md:text-sm">{userData.roleSummary}</p>
              </div>
            </Link>
          </div>

          <div className="flex flex-col gap-4 md:items-end">
            <nav className="flex flex-wrap items-center gap-2 md:gap-3">
              {navigation.map((item) => {
                // URLs end in a slash (trailingSlash), the hrefs above don't
                const path = router.asPath.split(/[?#]/)[0].replace(/(.)\/$/, "$1");
                const isActive = path === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-pill ${isActive ? "is-active" : ""}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <a
                href={userData.socialLinks.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[var(--txt-2)] transition hover:text-[var(--violet)]"
              >
                GitHub <FiArrowUpRight />
              </a>
              <a
                href={userData.socialLinks.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[var(--txt-2)] transition hover:text-[var(--blue)]"
              >
                LinkedIn <FiArrowUpRight />
              </a>
              <button
                type="button"
                aria-label="Toggle theme"
                onClick={() => setTheme(isDark ? "light" : "dark")}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--bdr)] text-[var(--amber)] transition hover:bg-[var(--amber-wash)]"
              >
                {mounted && isDark ? <FiSun /> : <FiMoon />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
