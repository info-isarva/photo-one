import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const countries = [
  {
    name: "United Arab Emirates",
    short: "UAE",
    code: "ae",
    doc: "Emirates ID / Residency Visa",
    size: "35 × 45 mm",
    bg: "White background",
  },
  {
    name: "United States",
    short: "USA",
    code: "us",
    doc: "DS-160 / US Passport",
    size: "2 × 2 in",
    bg: "White / off-white",
  },
  {
    name: "Schengen / EU",
    short: "EU",
    code: "eu",
    doc: "Tourist & Business Visa",
    size: "35 × 45 mm",
    bg: "Light grey",
  },
  {
    name: "United Kingdom",
    short: "UK",
    code: "gb",
    doc: "Passport / UKVI",
    size: "35 × 45 mm",
    bg: "Light grey / cream",
  },
  {
    name: "India",
    short: "IN",
    code: "in",
    doc: "OCI / Passport",
    size: "51 × 51 mm",
    bg: "White background",
  },
  {
    name: "Canada",
    short: "CA",
    code: "ca",
    doc: "Visitor Visa / PR",
    size: "50 × 70 mm",
    bg: "White / light",
  },
];

function CountryCard({ c }: { c: (typeof countries)[number] }) {
  return (
    <Link
      href="/order/new"
      className="country-card-soft group relative w-[280px] shrink-0 overflow-hidden rounded-2xl border border-line/50 bg-white p-5"
    >
      <span className="country-card-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent" />

      <div className="relative flex items-start gap-4">
        <div className="relative h-12 w-[4.25rem] shrink-0 overflow-hidden rounded-lg ring-1 ring-line/50 shadow-sm transition duration-300 group-hover:scale-105">
          <Image
            src={`https://flagcdn.com/w160/${c.code}.png`}
            alt={`${c.name} flag`}
            fill
            sizes="68px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-display text-lg font-bold text-ink-strong transition group-hover:text-teal">
                {c.short}
              </p>
              <p className="truncate text-sm text-muted">{c.name}</p>
            </div>
            <span className="mt-0.5 grid h-8 w-8 place-items-center rounded-full bg-surface-low text-teal transition duration-300 group-hover:translate-x-0.5 group-hover:bg-teal group-hover:text-white">
              <ArrowRight size={14} />
            </span>
          </div>
        </div>
      </div>

      <div className="relative mt-5 grid grid-cols-2 gap-3 rounded-xl bg-surface-low/80 p-3 transition duration-300 group-hover:bg-teal/10">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Size</p>
          <p className="mt-1 text-sm font-semibold text-ink-strong">{c.size}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Background</p>
          <p className="mt-1 text-sm font-semibold text-ink-strong">{c.bg}</p>
        </div>
      </div>

      <p className="relative mt-3 text-sm text-muted">{c.doc}</p>
    </Link>
  );
}

export function CountryGrid() {
  const loop = [...countries, ...countries];

  return (
    <div className="country-marquee relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2 overflow-hidden">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-surface to-transparent sm:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-surface to-transparent sm:w-24" />

      <div className="country-marquee-track flex w-max gap-4 py-3 pl-6">
        {loop.map((c, i) => (
          <CountryCard key={`${c.code}-${i}`} c={c} />
        ))}
      </div>
    </div>
  );
}
