import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Boxes,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  FileSpreadsheet,
  Gavel,
  Layers,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { MOTION_EASE } from './motion';
import {
  handleImgFallback,
  resolveAssetImage,
  SectionHeader,
  StatusBadge,
} from './ui-kit';

export interface AssetClassConfig {
  id: string;
  name: string;
  subcategories: string[];
  icon: LucideIcon;
  image: string;
  accentClass: string;
  markets: string[];
  eligibilityRules: string[];
  evidenceRequirements: string[];
  extensibleNote: string;
}

export const ASSET_CLASSES: AssetClassConfig[] = [
  {
    id: 'trade-receivables',
    name: 'Trade Receivables',
    subcategories: ['Commercial invoices', 'Export receivables', 'Domestic receivables'],
    icon: FileSpreadsheet,
    image: 'images/market-primary.jpg',
    accentClass: 'from-blue-500/20 to-cyan-500/15 text-blue-600 dark:text-blue-300',
    markets: ['Primary', 'Secondary', 'OTC'],
    eligibilityRules: [
      'Verified seller & obligor KYB with active commercial supply contract',
      'No prior lien or duplicate DRR financing registration',
      'Determinable invoice amount free of unresolved credit notes',
    ],
    evidenceRequirements: [
      'Commercial invoice & ERP hash match',
      'Signed delivery proof (POD / Bill of Lading)',
      'Master supply agreement & notice of assignment',
    ],
    extensibleNote: 'Configurable per trade corridor, currency, and credit-insurer endorsement policy.',
  },
  {
    id: 'contractual-receivables',
    name: 'Contractual Receivables',
    subcategories: ['Service contracts', 'Milestone payments', 'Project receivables'],
    icon: FileCheck2,
    image: 'images/hero-exchange.jpg',
    accentClass: 'from-indigo-500/20 to-blue-500/15 text-indigo-600 dark:text-indigo-300',
    markets: ['Primary', 'Secondary'],
    eligibilityRules: [
      'Written contract confirming milestone payment schedule',
      'Acceptance certificate for completed performance phase',
      'Assignment permitted under governing-law terms',
    ],
    evidenceRequirements: [
      'Executed service / project contract',
      'Buyer milestone sign-off certificate',
      'Legal enforceability & anti-assignment review',
    ],
    extensibleNote: 'Supports staged drawdowns and project-specific reserve holdbacks.',
  },
  {
    id: 'supply-chain-assets',
    name: 'Supply Chain Assets',
    subcategories: ['Supplier invoices', 'Purchase orders', 'Supply chain obligations'],
    icon: Boxes,
    image: 'images/asset-agri.jpg',
    accentClass: 'from-cyan-500/20 to-emerald-500/15 text-cyan-700 dark:text-cyan-300',
    markets: ['Primary', 'OTC'],
    eligibilityRules: [
      'Anchor buyer credit grade meeting mandate minimum',
      'Confirmed ERP approval or irrevocable PO undertaking',
      'Clear maturity date and dilution reserve parameters',
    ],
    evidenceRequirements: [
      'Purchase order & buyer acknowledgement',
      'Historical supplier performance & dilution tape',
      'Approved payment confirmation workflow',
    ],
    extensibleNote: 'Supports pre-shipment PO programmes and post-acceptance invoice discounting.',
  },
  {
    id: 'corporate-credit',
    name: 'Corporate Credit',
    subcategories: ['Private credit', 'Short-term corporate obligations'],
    icon: Building2,
    image: 'images/market-secondary.jpg',
    accentClass: 'from-violet-500/20 to-indigo-500/15 text-violet-600 dark:text-violet-300',
    markets: ['Primary', 'Secondary', 'Trading Desk'],
    eligibilityRules: [
      'Audited financial statements & covenant compliance check',
      'Board borrowing authority & AML/sanctions clearance',
      'Concentration limit compliance at portfolio level',
    ],
    evidenceRequirements: [
      'Promissory note / facility term sheet',
      'Credit underwriting memo & rating summary',
      'Signed intercreditor or subordination deed (if applicable)',
    ],
    extensibleNote: 'Extensible for bilateral notes, syndicated tranches, and revolving lines.',
  },
  {
    id: 'structured-receivables',
    name: 'Structured Receivables',
    subcategories: ['Receivables pools', 'Portfolio-backed exposures'],
    icon: Layers,
    image: 'Glassy Blue Ribbon Flow.png',
    accentClass: 'from-emerald-500/20 to-teal-500/15 text-emerald-700 dark:text-emerald-300',
    markets: ['Secondary', 'OTC', 'Trading Desk'],
    eligibilityRules: [
      'Automated batch eligibility & obligor concentration checks',
      'Segregated SPV / compartment ownership structure',
      'Historical aging, default, and dilution tape validation',
    ],
    evidenceRequirements: [
      'Loan/invoice-level stratification tape',
      'SPV / trustee deed & waterfall schedule',
      'Servicing agreement & audit confirmation',
    ],
    extensibleNote: 'Configurable replenishment rules for forward-flow and bulk acquisitions.',
  },
  {
    id: 'distressed-assets',
    name: 'Distressed Assets',
    subcategories: ['Defaulted receivables', 'Overdue positions', 'NPL exposures'],
    icon: Gavel,
    image: 'images/market-liquidation.jpg',
    accentClass: 'from-amber-500/20 to-orange-500/15 text-amber-700 dark:text-amber-300',
    markets: ['Liquidation', 'Recovery'],
    eligibilityRules: [
      'Verified legal claim chain & unpaid balance statement',
      'No conflicting recovery mandate or active liquidation lock',
      'Disclosed dispute, insolvency, or statute-of-limitations status',
    ],
    evidenceRequirements: [
      'Arrears ledger & demand notice history',
      'Original invoice, deed & prior assignment trail',
      'Recovery assessment & indicative valuation memo',
    ],
    extensibleNote: 'Supports single-name sales, sealed-bid auctions, and recovery mandates.',
  },
  {
    id: 'collateral-backed',
    name: 'Collateral-Backed Exposures',
    subcategories: ['Secured receivables', 'Collateral-backed credit'],
    icon: Shield,
    image: 'images/market-recovery.jpg',
    accentClass: 'from-slate-500/20 to-blue-500/15 text-slate-700 dark:text-slate-200',
    markets: ['Primary', 'Liquidation', 'Recovery'],
    eligibilityRules: [
      'Perfected security interest registered in relevant jurisdiction',
      'Independent collateral valuation within validity window',
      'Clear priority ranking over competing secured claims',
    ],
    evidenceRequirements: [
      'Security agreement / pledge / charge filing',
      'Third-party appraisal & insurance certificate',
      'Jurisdictional enforcement legal opinion',
    ],
    extensibleNote: 'Extensible across inventory, equipment, real estate, and guarantee backing.',
  },
];

export function AssetClassDiscovery({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const [selected, setSelected] = useState<AssetClassConfig | null>(null);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    slidesToScroll: 1,
    dragFree: false,
  });

  const [selectedSnap, setSelectedSnap] = useState(0);
  const [snapList, setSnapList] = useState<number[]>([]);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncCarousel = useCallback(() => {
    if (!emblaApi) return;
    setSelectedSnap(emblaApi.selectedScrollSnap());
    setSnapList(emblaApi.scrollSnapList());
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    syncCarousel();
    emblaApi.on('select', syncCarousel);
    emblaApi.on('reInit', syncCarousel);
    return () => {
      emblaApi.off('select', syncCarousel);
      emblaApi.off('reInit', syncCarousel);
    };
  }, [emblaApi, syncCarousel]);

  return (
    <section aria-label="Discover by asset class">
      <SectionHeader
        eyebrow="Extensible Asset Taxonomy"
        title="Discover by asset class"
        description="Swipe or paginate across underlying financial instruments. Each asset class supports configurable eligibility rules and evidence requirements."
        action={
          <div className="flex items-center gap-2">
            {/* Glass Prev / Next Controls */}
            <div className="glass-tabbar inline-flex items-center gap-1 rounded-full p-1">
              <button
                type="button"
                aria-label="Previous asset classes"
                disabled={!canPrev}
                onClick={() => emblaApi?.scrollPrev()}
                className="grid size-8 place-items-center rounded-full text-foreground transition-colors hover:bg-white/80 hover:text-primary disabled:opacity-35 disabled:hover:bg-transparent dark:hover:bg-white/[0.1]"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="min-w-[42px] text-center font-mono text-[11px] font-semibold text-muted-foreground tabular-nums">
                {selectedSnap + 1} / {Math.max(1, snapList.length)}
              </span>
              <button
                type="button"
                aria-label="Next asset classes"
                disabled={!canNext}
                onClick={() => emblaApi?.scrollNext()}
                className="grid size-8 place-items-center rounded-full text-foreground transition-colors hover:bg-white/80 hover:text-primary disabled:opacity-35 disabled:hover:bg-transparent dark:hover:bg-white/[0.1]"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="hidden h-9 gap-1.5 rounded-full text-xs font-semibold sm:inline-flex"
              onClick={() => onNavigate('/search')}
            >
              <SlidersHorizontal className="size-3.5 text-primary" /> Directory
            </Button>
          </div>
        }
      />

      {/* Embla Carousel Viewport */}
      <div className="overflow-hidden py-1" ref={emblaRef}>
        <div className="-ml-5 flex">
          {ASSET_CLASSES.map((asset, idx) => {
            const Icon = asset.icon;
            return (
              <div
                key={asset.id}
                className="min-w-0 shrink-0 grow-0 basis-[88%] pl-5 sm:basis-1/2 lg:basis-1/3"
              >
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.34, delay: Math.min(idx * 0.05, 0.25), ease: MOTION_EASE }}
                  className="h-full"
                >
                  <Card className="glass-card group flex h-full flex-col overflow-hidden rounded-[22px] border border-white/85 p-0 transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_22px_46px_-22px_rgba(0,82,255,0.26)] dark:border-white/[0.11]">
                    {/* Stock Image Cover */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#06183b]">
                      <img
                        src={resolveAssetImage(asset.image)}
                        alt={asset.name}
                        loading="lazy"
                        decoding="async"
                        onError={handleImgFallback}
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#041c4b]/88 via-[#041c4b]/24 to-transparent"
                      />
                      <div className="absolute top-3 right-3 left-3 flex items-start justify-between gap-2">
                        <span
                          className={cn(
                            'grid size-9 place-items-center rounded-xl border border-white/75 bg-white/92 shadow-sm backdrop-blur-md',
                            asset.accentClass,
                          )}
                        >
                          <Icon className="size-4.5" />
                        </span>
                        <div className="flex flex-wrap justify-end gap-1">
                          {asset.markets.map(m => (
                            <span
                              key={m}
                              className="rounded-full border border-white/25 bg-[#041c4b]/60 px-2 py-0.5 text-[9.5px] font-semibold text-white backdrop-blur-md"
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="absolute right-4 bottom-3 left-4 flex items-end justify-between gap-2">
                        <h3 className="text-base font-semibold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(4,20,51,0.85)]">
                          {asset.name}
                        </h3>
                        <span className="shrink-0 font-mono text-[10.5px] font-semibold text-white/80">
                          0{idx + 1}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="flex flex-1 flex-col gap-3.5 p-4 sm:p-5">
                      <div className="flex flex-wrap gap-1.5">
                        {asset.subcategories.map(sub => (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => onNavigate(`/search?q=${encodeURIComponent(sub)}`)}
                            className="rounded-full border border-border/70 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-foreground/85 transition-colors hover:border-primary/45 hover:bg-primary/[0.08] hover:text-primary dark:bg-white/[0.05]"
                          >
                            {sub}
                          </button>
                        ))}
                      </div>

                      <p className="line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
                        {asset.extensibleNote}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/50 pt-3 text-[11.5px]">
                        <button
                          type="button"
                          onClick={() => setSelected(asset)}
                          className="font-semibold text-muted-foreground transition-colors hover:text-primary"
                        >
                          Eligibility &amp; evidence →
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/search?q=${encodeURIComponent(asset.name)}`)}
                          className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                        >
                          Browse <ArrowRight className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination Dots */}
      {snapList.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2" aria-label="Carousel pagination">
          {snapList.map((_, idx) => {
            const active = idx === selectedSnap;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => emblaApi?.scrollTo(idx)}
                className={cn(
                  'h-2 rounded-full transition-all duration-300',
                  active
                    ? 'w-7 bg-[linear-gradient(90deg,#0052ff_0%,#00a8ff_100%)] shadow-[0_2px_10px_-2px_rgba(0,82,255,0.65)]'
                    : 'w-2 bg-primary/25 hover:bg-primary/45',
                )}
              />
            );
          })}
        </div>
      )}

      {/* Configurable Eligibility & Evidence Inspector Modal */}
      <Dialog open={selected !== null} onOpenChange={v => !v && setSelected(null)}>
        <DialogContent className="overflow-hidden rounded-[24px] border border-white/80 bg-white/95 backdrop-blur-2xl sm:max-w-lg dark:border-white/[0.12] dark:bg-[#0d1728]/95">
          {selected && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge label="Extensible Asset Class" tone="info" />
                  {selected.markets.map(m => (
                    <span key={m} className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                      {m}
                    </span>
                  ))}
                </div>
                <DialogTitle className="mt-2 text-lg">{selected.name}</DialogTitle>
                <DialogDescription className="text-xs">
                  {selected.extensibleNote}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-1 text-xs">
                <div>
                  <p className="mb-2 text-[10.5px] font-bold uppercase tracking-wider text-primary">
                    Configurable Eligibility Rules
                  </p>
                  <ul className="space-y-1.5">
                    {selected.eligibilityRules.map(rule => (
                      <li key={rule} className="flex items-start gap-2 rounded-xl border border-border/60 bg-background/65 px-3 py-2">
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="mb-2 text-[10.5px] font-bold uppercase tracking-wider text-primary">
                    Evidence Requirements
                  </p>
                  <ul className="space-y-1.5">
                    {selected.evidenceRequirements.map(req => (
                      <li key={req} className="flex items-start gap-2 rounded-xl border border-border/60 bg-background/65 px-3 py-2">
                        <FileCheck2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <DialogFooter>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => setSelected(null)}>
                  Close
                </Button>
                <Button
                  size="sm"
                  className="gap-1.5 rounded-full"
                  onClick={() => {
                    const name = selected.name;
                    setSelected(null);
                    onNavigate(`/search?q=${encodeURIComponent(name)}`);
                  }}
                >
                  Explore {selected.name} <ArrowRight className="size-3.5" />
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
