interface CorridorCountry {
  name: string;
  code: string;
  flag: React.ReactNode;
}

function KenyaFlag() {
  return (
    <svg viewBox="0 0 36 24" className="h-5 w-8 shrink-0 rounded-[4px] ring-1 ring-black/10" aria-hidden="true">
      <rect width="36" height="7.5" fill="#111111" />
      <rect y="7.5" width="36" height="1.2" fill="#ffffff" />
      <rect y="8.7" width="36" height="6.6" fill="#bb0000" />
      <rect y="15.3" width="36" height="1.2" fill="#ffffff" />
      <rect y="16.5" width="36" height="7.5" fill="#006600" />
      <path d="M14.1 3.7 L21.9 20.3 M21.9 3.7 L14.1 20.3" stroke="#ffffff" strokeWidth="1.35" />
      <ellipse cx="18" cy="12" rx="3.1" ry="5.7" fill="#bb0000" stroke="#111111" strokeWidth="0.65" />
      <ellipse cx="18" cy="12" rx="1.25" ry="3.9" fill="#111111" />
      <circle cx="18" cy="12" r="0.9" fill="#ffffff" />
    </svg>
  );
}

function NigeriaFlag() {
  return (
    <svg viewBox="0 0 36 24" className="h-5 w-8 shrink-0 rounded-[4px] ring-1 ring-black/10" aria-hidden="true">
      <rect width="12" height="24" fill="#008751" />
      <rect x="12" width="12" height="24" fill="#ffffff" />
      <rect x="24" width="12" height="24" fill="#008751" />
    </svg>
  );
}

function SouthAfricaFlag() {
  return (
    <svg viewBox="0 0 36 24" className="h-5 w-8 shrink-0 rounded-[4px] ring-1 ring-black/10" aria-hidden="true">
      <rect width="36" height="12" fill="#e03c31" />
      <rect y="12" width="36" height="12" fill="#001489" />
      <path d="M0 0 L15.8 12 L0 24 Z" fill="#000000" />
      <path d="M0 0 L15.8 12 L36 12" fill="none" stroke="#ffffff" strokeWidth="5.1" />
      <path d="M0 24 L15.8 12 L36 12" fill="none" stroke="#ffffff" strokeWidth="5.1" />
      <path d="M0 0 L15.8 12 L36 12" fill="none" stroke="#007749" strokeWidth="3.1" />
      <path d="M0 24 L15.8 12 L36 12" fill="none" stroke="#007749" strokeWidth="3.1" />
      <path d="M0 3.9 L10.5 12 L0 20.1" fill="none" stroke="#ffb81c" strokeWidth="1.8" />
    </svg>
  );
}

function GhanaFlag() {
  return (
    <svg viewBox="0 0 36 24" className="h-5 w-8 shrink-0 rounded-[4px] ring-1 ring-black/10" aria-hidden="true">
      <rect width="36" height="8" fill="#ce1126" />
      <rect y="8" width="36" height="8" fill="#fcd116" />
      <rect y="16" width="36" height="8" fill="#006b3f" />
      <polygon
        points="18,8.4 18.9,11.1 21.75,11.1 19.42,12.75 20.32,15.45 18,13.8 15.68,15.45 16.58,12.75 14.25,11.1 17.1,11.1"
        fill="#111111"
      />
    </svg>
  );
}

function RwandaFlag() {
  return (
    <svg viewBox="0 0 36 24" className="h-5 w-8 shrink-0 rounded-[4px] ring-1 ring-black/10" aria-hidden="true">
      <rect width="36" height="12" fill="#00a1de" />
      <rect y="12" width="36" height="6" fill="#fad201" />
      <rect y="18" width="36" height="6" fill="#20603d" />
      <circle cx="28.8" cy="5.7" r="2.15" fill="#e5be01" />
      <circle cx="28.8" cy="5.7" r="2.9" fill="none" stroke="#e5be01" strokeWidth="0.65" strokeDasharray="0.8 0.8" />
    </svg>
  );
}

const CORRIDOR_COUNTRIES: CorridorCountry[] = [
  { name: 'Kenya', code: 'KE', flag: <KenyaFlag /> },
  { name: 'Nigeria', code: 'NG', flag: <NigeriaFlag /> },
  { name: 'South Africa', code: 'ZA', flag: <SouthAfricaFlag /> },
  { name: 'Ghana', code: 'GH', flag: <GhanaFlag /> },
  { name: 'Rwanda', code: 'RW', flag: <RwandaFlag /> },
];

/**
 * Transparent partnership-style infinite corridor marquee.
 * Features open breathing room, feathered edge fades, country name above
 * its vector SVG flag, and subtle grayscale-to-vivid hover illumination.
 */
export function CountryMarqueeBanner({
  onSelectCountry,
}: {
  onSelectCountry: (country: string) => void;
}) {
  const repeated = [...CORRIDOR_COUNTRIES, ...CORRIDOR_COUNTRIES, ...CORRIDOR_COUNTRIES];

  return (
    <section
      aria-label="Active trade corridors"
      className="relative overflow-hidden border-y border-foreground/[0.06] bg-transparent py-6 dark:border-white/[0.08]"
    >
      <p className="mb-5 text-center text-[10.5px] font-semibold uppercase tracking-[0.22em] text-muted-foreground/85">
        Active Institutional Trade Corridors
      </p>

      {/* Transparent feathered horizontal edge mask */}
      <div className="marquee-wrapper relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent_0%,black_96px,black_calc(100%-96px),transparent_100%)] sm:[mask-image:linear-gradient(to_right,transparent_0%,black_180px,black_calc(100%-180px),transparent_100%)]">
        <div className="animate-tdrr-marquee items-center">
          {/* First half */}
          <div className="flex shrink-0 items-center gap-14 pr-14 sm:gap-24 sm:pr-24">
            {repeated.map((country, idx) => (
              <button
                key={`a-${country.code}-${idx}`}
                type="button"
                onClick={() => onSelectCountry(country.name)}
                className="group flex shrink-0 flex-col items-center gap-2.5 bg-transparent py-1 text-center opacity-75 transition-all duration-300 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none"
              >
                <span className="transition-all duration-300 grayscale-[30%] group-hover:scale-110 group-hover:grayscale-0">
                  {country.flag}
                </span>
                <span className="text-[15px] font-semibold tracking-[-0.015em] whitespace-nowrap text-foreground/80 transition-colors duration-300 group-hover:text-foreground sm:text-[16px]">
                  {country.name}
                </span>
              </button>
            ))}
          </div>

          {/* Exact duplicate half for seamless loop reset */}
          <div
            aria-hidden="true"
            className="flex shrink-0 items-center gap-14 pr-14 sm:gap-24 sm:pr-24"
          >
            {repeated.map((country, idx) => (
              <button
                key={`b-${country.code}-${idx}`}
                type="button"
                tabIndex={-1}
                onClick={() => onSelectCountry(country.name)}
                className="group flex shrink-0 flex-col items-center gap-2.5 bg-transparent py-1 text-center opacity-75 transition-all duration-300 hover:opacity-100 focus-visible:outline-none"
              >
                <span className="transition-all duration-300 grayscale-[30%] group-hover:scale-110 group-hover:grayscale-0">
                  {country.flag}
                </span>
                <span className="text-[15px] font-semibold tracking-[-0.015em] whitespace-nowrap text-foreground/80 transition-colors duration-300 group-hover:text-foreground sm:text-[16px]">
                  {country.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
