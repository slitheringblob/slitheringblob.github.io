import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useTheme } from "next-themes";
import { FiMoon, FiSun } from "react-icons/fi";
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
    <header className="editorial-wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-4 pt-6 md:pt-8">
      <Link href="/" className="inline-flex items-center gap-3 text-base font-bold tracking-[-0.04em] text-[var(--txt)]">
        <span className="relative h-9 w-9 overflow-hidden rounded-full bg-[var(--surface-2)]">
          <Image src={userData.avatarUrl} alt="" fill className="object-cover" sizes="36px" priority />
        </span>
        {userData.name}
      </Link>

      <div className="flex w-full items-center justify-between gap-6 text-[13px] sm:w-auto">
        <nav className="flex items-center gap-6">
          {navigation.map((item) => {
            // URLs end in a slash (trailingSlash), the hrefs above don't
            const path = router.asPath.split(/[?#]/)[0].replace(/(.)\/$/, "$1");
            const isActive = path === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`nav-link ${isActive ? "is-active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <button
          type="button"
          aria-label="Toggle theme"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          className="-mr-3 inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--txt-2)] transition hover:text-[var(--amber)]"
        >
          {mounted && isDark ? <FiSun /> : <FiMoon />}
        </button>
      </div>
    </header>
  );
}
