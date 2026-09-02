import Link from "next/link";

const links = [
  { href: "#how-it-works", label: "About" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "Privacy" },
  { href: "#faq", label: "Terms" },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-black/10 bg-white">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-6 py-10 sm:flex-row sm:items-end sm:justify-between sm:gap-10 md:px-12 md:py-14">
        <Link
          href="/"
          className="font-landing text-[clamp(2.75rem,8vw,5.75rem)] font-black leading-none tracking-[-0.06em] text-landing-ink lowercase"
        >
          findscribe.
        </Link>
        <nav className="flex flex-wrap items-center gap-x-8 gap-y-2 pb-1 text-[14px] font-medium text-landing-muted">
          {links.map((link) => (
            <Link key={link.label} href={link.href} className="hover:text-landing-ink">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
