import Link from "next/link";

const columns = [
  {
    title: "Product",
    links: [
      { href: "#product", label: "Overview" },
      { href: "#how-it-works", label: "How it works" },
      { href: "#pricing", label: "Pricing" },
    ],
  },
  {
    title: "Workspace",
    links: [
      { href: "/app", label: "Chat" },
      { href: "/login", label: "Log in" },
      { href: "/signup", label: "Sign up" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "#faq", label: "FAQ" },
      { href: "#faq", label: "Privacy" },
      { href: "#faq", label: "Terms" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-black/[0.06] bg-white">
      <div className="mx-auto grid max-w-[1120px] gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8 md:py-16">
        <div>
          <Link href="/" className="text-[18px] font-medium tracking-[-0.03em] text-brand">
            FindScribe
          </Link>
          <p className="mt-3 max-w-xs text-[14px] leading-6 text-[#6b6b6b]">
            Find viral content, transcribe it, and turn winning patterns into reusable templates.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#8a8a8a]">{column.title}</p>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-[14px] text-[#111]/70 transition hover:text-[#111]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1120px] items-center justify-between px-5 py-5 text-[12px] text-[#8a8a8a] md:px-8">
        <p>© {new Date().getFullYear()} FindScribe</p>
        <p>YouTube live · Instagram, TikTok, Facebook next</p>
      </div>
    </footer>
  );
}
