import React from "react";
import { useRouter } from "next/router";
import { FiArrowUpRight } from "react-icons/fi";
import userData from "@/constants/data";

const links = [
  { href: userData.socialLinks.github, label: "GitHub" },
  { href: userData.socialLinks.linkedin, label: "LinkedIn" },
  { href: userData.resumeUrl, label: "Resume" },
];

export default function Footer() {
  // The home page is centred; the other pages line up with their left-hand labels
  const centred = useRouter().pathname === "/";

  return (
    <footer className="editorial-wrap pb-10">
      <div className={`ruled py-10 md:py-12 ${centred ? "is-centred text-center" : ""}`}>
        <h2 className={centred ? "sr-only" : "ruled-label"}>Contact</h2>
        <div>
          <a
            href={`mailto:${userData.email}`}
            className="break-words text-[clamp(20px,3.6vw,40px)] font-extrabold leading-tight tracking-[-0.05em] text-[var(--amber)] underline decoration-transparent decoration-2 underline-offset-8 transition hover:decoration-current"
          >
            {userData.email}
          </a>
          <div className={`mt-7 flex flex-wrap gap-x-7 gap-y-4 ${centred ? "justify-center" : ""}`}>
            {links.map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="text-link">
                {link.label} <FiArrowUpRight />
              </a>
            ))}
          </div>
          <p className="mt-14 text-xs text-[var(--txt-3)]">
            © {new Date().getFullYear()} {userData.name}, {userData.address}
          </p>
        </div>
      </div>
    </footer>
  );
}
