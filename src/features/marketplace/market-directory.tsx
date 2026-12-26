import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  LayoutGrid,
  List,
  Repeat2,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import {
  formatMoney,
  MARKET_META,
  type Institution,
  type MarketType,
  type Opportunity,
} from './types';
import {
  handleImgFallback,
  marketTone,
  OpportunityCard,
  PageShell,
  resolveAssetImage,
  StatusBadge,
  VerificationPillRow,
} from './ui-kit';

export function MarketDirectoryPage({
  market,
  opportunities,
  institutions,
  savedIds,
  compareIds,
  onToggleSave,
  onToggleCompare,
  onOpenOpportunity,
  onAction,
  onNavigate,
}: {
  market: MarketType;
  opportunities: Opportunity[];
  institutions: Institution[];
  savedIds: string[];
  compareIds: string[];
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenOpportunity: (item: Opportunity) => void;
  onAction: (item: Opportunity) => void;
  onNavigate: (path: string) => void;
}) {
  const meta = MARKET_META[market];
  const [query, setQuery] = useState('');
  const [jurisdiction, setJurisdiction] = useState('All');
  const [risk, setRisk] = useState('All');
  const [currency, setCurrency] = useState('All');
  const [sort, setSort] = useState('recommended');
  const [view, setView] = useState<'grid' | 'table'>('grid');
  const [recoveryTab, setRecoveryTab] = useState<'mandates' | 'partners'>('mandates');

  const marketItems = useMemo(
    () => opportunities.filter(o => o.market === market),
    [opportunities, market],
  );

  const jurisdictions = useMemo(
    () => Array.from(new Set(marketItems.map(i => i.jurisdiction))),
    [marketItems],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = marketItems.filter(o => {
      if (
        q &&
        !o.title.toLowerCase().includes(q) &&
        !o.drrId.toLowerCase().includes(q) &&
        !(o.tokenSymbol?.toLowerCase().includes(q) ?? false) &&
        !o.originator.toLowerCase().includes(q) &&
        !o.obligor.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (jurisdiction !== 'All' && o.jurisdiction !== jurisdiction) return false;
      if (risk !== 'All' && o.riskGrade !== risk) return false;
      if (currency !== 'All' && o.currency !== currency) return false;
      return true;
    });
    if (sort === 'highest') return [...list].sort((a, b) => b.headlineAmount - a.headlineAmount);
    if (sort === 'face') return [...list].sort((a, b) => b.faceValue - a.faceValue);
    if (sort === 'maturity') return [...list].sort((a, b) => a.tenorDays - b.tenorDays);
    return list;
  }, [marketItems, query, jurisdiction, risk, currency, sort]);

  const totalFace = marketItems.reduce((sum, i) => sum + i.faceValue, 0);
  const totalHeadline = marketItems.reduce((sum, i) => sum + i.headlineAmount, 0);
  const recoveryPartners = institutions.filter(
    i => i.category === 'Recovery Agency' || i.category === 'Legal Firm',
  );

  const clearFilters = () => {
    setQuery('');
    setJurisdiction('All');
    setRisk('All');
    setCurrency('All');
    setSort('recommended');
  };

  return (
    <PageShell className="space-y-6">
      {/* Market Banner with Editorial Stock Image */}
      <div className="relative overflow-hidden rounded-[26px] border border-white/30 bg-[#041c4b] p-6 text-white shadow-[0_24px_60px_-28px_rgba(4,28,75,0.48)] sm:p-8">
        <img
          src={resolveAssetImage(meta.image)}
          alt=""
          aria-hidden="true"
          onError={handleImgFallback}
          className="pointer-events-none absolute inset-0 size-full object-cover opacity-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041c4b]/92 via-[#041c4b]/80 to-[#0052ff]/35"
        />

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex h-5 items-center gap-1.5 rounded-full bg-white/15 px-2.5 text-[10.5px] font-semibold text-[#c6e0ff] ring-1 ring-white/20 backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-[#00e6b8]" />
              {meta.name} Marketplace
            </span>
            <h1 className="mt-3 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
              {meta.name}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-white/80">{meta.tagline}</p>
          </div>

          {market === 'secondary' ? (
            <Button
              size="sm"
              className="h-9 gap-1.5 rounded-xl bg-white px-4 text-xs font-semibold text-[#041c4b] shadow-sm hover:bg-white/90"
              onClick={() => onNavigate('/trade')}
            >
              <Repeat2 className="size-3.5" /> Open Trading Desk <ArrowUpRight className="size-3.5" />
            </Button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-medium text-white/90 backdrop-blur-md">
              <ShieldCheck className="size-3.5 text-[#00e6b8]" /> Originated in participant portals
            </span>
          )}
        </div>

        {/* Market stats strip */}
        <div className="relative z-10 mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Active Listings', value: marketItems.length },
            { label: 'Gross Face Value', value: formatMoney(totalFace, 'USD') },
            { label: meta.statLabel, value: formatMoney(totalHeadline, 'USD') },
            { label: 'Jurisdictions Covered', value: jurisdictions.length },
          ].map(s => (
            <div
              key={s.label}
              className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md"
            >
              <p className="text-[10.5px] font-semibold text-white/75">{s.label}</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-white">{s.value}</p>
            </div>
          ))}
        </div>

        {market === 'recovery' && (
          <div className="relative z-10 mt-5 inline-flex rounded-xl border border-white/20 bg-white/10 p-1 backdrop-blur-md">
            {([
              { id: 'mandates', label: `Recovery Mandates (${marketItems.length})` },
              { id: 'partners', label: `Accredited Partners (${recoveryPartners.length})` },
            ] as const).map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => setRecoveryTab(t.id)}
                className={cn(
                  'rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors',
                  recoveryTab === t.id
                    ? 'bg-white text-[#041c4b] shadow-xs'
                    : 'text-white/80 hover:text-white',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {market === 'recovery' && recoveryTab === 'partners' ? (
        <div className="grid gap-4 md:grid-cols-2">
          {recoveryPartners.map(p => (
            <Card key={p.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/80 p-5 dark:border-white/[0.11]">
              <div className="flex items-start gap-3">
                <span className={`grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${p.accent} text-xs font-bold text-white`}>
                  {p.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-base font-semibold">{p.name}</h3>
                    {p.verified && <BadgeCheck className="size-4 text-primary" />}
                  </div>
                  <p className="text-xs font-medium text-primary">{p.category} · {p.capacity}</p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">{p.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {p.capabilities.map(c => (
                  <span key={c} className="rounded-md bg-muted px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                    {c}
                  </span>
                ))}
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-border/50 pt-3 text-xs">
                <span className="font-medium text-foreground">{p.performanceMetric}</span>
                <Button size="xs" variant="outline" onClick={() => onNavigate(`/institutions/${p.id}`)}>
                  View Profile
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <>
          {/* Filter & Sort Bar */}
          <Card className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 p-3.5 dark:border-white/[0.11]">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] max-w-xs flex-1">
                <Search className="pointer-events-none absolute top-2.5 left-3 size-3.5 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Filter title, DRR, token, obligor…"
                  className="h-9 rounded-xl pl-8 text-xs"
                />
              </div>

              <Select value={jurisdiction} onValueChange={setJurisdiction}>
                <SelectTrigger className="h-9 w-36 rounded-xl text-xs">
                  <SlidersHorizontal className="mr-1.5 size-3 text-muted-foreground" />
                  <SelectValue placeholder="Jurisdiction" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Jurisdictions</SelectItem>
                  {jurisdictions.map(j => <SelectItem key={j} value={j}>{j}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={risk} onValueChange={setRisk}>
                <SelectTrigger className="h-9 w-28 rounded-xl text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Risk</SelectItem>
                  {['A-', 'BBB+', 'BBB', 'BB+', 'BB', 'B+'].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="h-9 w-28 rounded-xl text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">Currency</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="h-9 w-40 rounded-xl text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="recommended">Recommended</SelectItem>
                  <SelectItem value="highest">Highest Amount</SelectItem>
                  <SelectItem value="face">Highest Face Value</SelectItem>
                  <SelectItem value="maturity">Nearest Maturity</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-border/70 bg-background/60 p-1">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setView('grid')}
                className={cn('grid size-7 place-items-center rounded-lg', view === 'grid' ? 'bg-primary text-white' : 'text-muted-foreground')}
              >
                <LayoutGrid className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label="Table view"
                onClick={() => setView('table')}
                className={cn('grid size-7 place-items-center rounded-lg', view === 'table' ? 'bg-primary text-white' : 'text-muted-foreground')}
              >
                <List className="size-3.5" />
              </button>
            </div>
          </Card>

          {filtered.length === 0 ? (
            <Card className="glass-card rounded-2xl border p-12 text-center">
              <h3 className="text-base font-semibold">No opportunities found</h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground">
                Try changing your jurisdiction, risk classification, or currency filters to discover more opportunities.
              </p>
              <Button size="sm" variant="outline" className="mt-4" onClick={clearFilters}>
                Clear Filters
              </Button>
            </Card>
          ) : view === 'grid' ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map(op => (
                <OpportunityCard
                  key={op.id}
                  item={op}
                  saved={savedIds.includes(op.id)}
                  compared={compareIds.includes(op.id)}
                  onToggleSave={onToggleSave}
                  onToggleCompare={onToggleCompare}
                  onOpen={onOpenOpportunity}
                  onAction={onAction}
                />
              ))}
            </div>
          ) : (
            <Card className="glass-card overflow-hidden rounded-2xl border border-white/80 dark:border-white/[0.11]">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>DRR / Opportunity</TableHead>
                      <TableHead>Jurisdiction</TableHead>
                      <TableHead className="text-right">Face Value</TableHead>
                      <TableHead className="text-right">{meta.statLabel}</TableHead>
                      <TableHead>Pricing</TableHead>
                      <TableHead>Risk</TableHead>
                      <TableHead>Verification</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map(op => (
                      <TableRow key={op.id} className="cursor-pointer hover:bg-muted/40" onClick={() => onOpenOpportunity(op)}>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <p className="font-mono text-[10.5px] text-primary">{op.drrId}</p>
                            {op.tokenSymbol && (
                              <span className="rounded bg-primary/10 px-1 py-0.5 font-mono text-[9.5px] font-semibold text-primary">
                                {op.tokenSymbol}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-semibold">{op.title}</p>
                        </TableCell>
                        <TableCell className="text-xs">{op.jurisdiction}</TableCell>
                        <TableCell className="text-right text-xs tabular-nums">{formatMoney(op.faceValue, op.currency)}</TableCell>
                        <TableCell className="text-right text-xs font-semibold tabular-nums">{formatMoney(op.headlineAmount, op.currency)}</TableCell>
                        <TableCell className="text-xs font-medium text-primary">{op.indicativeRate}</TableCell>
                        <TableCell><StatusBadge label={op.riskGrade} tone={op.riskGrade.startsWith('A') ? 'success' : op.riskGrade.startsWith('BB') ? 'warning' : 'info'} /></TableCell>
                        <TableCell><VerificationPillRow checks={op.verification} /></TableCell>
                        <TableCell className="text-right">
                          <Button size="xs" onClick={e => { e.stopPropagation(); onAction(op); }}>Participate</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </>
      )}
    </PageShell>
  );
}
