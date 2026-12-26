import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  FileCheck2,
  Lock,
  Repeat2,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { formatMoney, type TokenInstrument } from '../types';
import { StatusBadge } from '../ui-kit';
import { TOKEN_META_MAP } from './trade-data';

type AssetTab = 'overview' | 'token' | 'legal' | 'pricing' | 'activity';

export function TradeAssetDetail({
  instrument,
  watchlisted,
  onToggleWatch,
  onTradeNow,
  onBack,
}: {
  instrument: TokenInstrument;
  watchlisted: boolean;
  onToggleWatch: (symbol: string) => void;
  onTradeNow: (symbol: string, side: 'Buy' | 'Sell') => void;
  onBack: () => void;
}) {
  const meta = TOKEN_META_MAP[instrument.symbol] ?? TOKEN_META_MAP['tDRR-74109'];
  const [tab, setTab] = useState<AssetTab>('overview');
  const spread =
    instrument.asks[0] && instrument.bids[0]
      ? (instrument.asks[0].pricePct - instrument.bids[0].pricePct).toFixed(2)
      : '0.20';

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3.5 py-1.5 text-xs font-semibold text-muted-foreground shadow-xs backdrop-blur-md hover:text-primary dark:border-white/[0.10] dark:bg-white/[0.06]"
      >
        <ArrowLeft className="size-3.5" /> Back to Trading Desk
      </button>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <Card className="glass-panel rounded-[24px] border border-white/85 p-6 dark:border-white/[0.11]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-primary">
                    {instrument.symbol}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">{instrument.drrId}</span>
                  <StatusBadge label={meta.marketStatus} tone={meta.marketStatus === 'Trading Open' ? 'success' : 'info'} />
                </div>
                <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">{instrument.name}</h1>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Issuer: <strong className="text-foreground">{instrument.issuer}</strong> · Debtor: <strong className="text-foreground">{meta.debtor}</strong> · {meta.jurisdiction}
                </p>
              </div>
              <Button size="xs" variant="outline" className="gap-1 rounded-full" onClick={() => onToggleWatch(instrument.symbol)}>
                <Bookmark className={cn('size-3.5', watchlisted && 'fill-current text-primary')} /> {watchlisted ? 'Saved' : 'Watchlist'}
              </Button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-border/60 bg-background/65 p-3">
                <p className="text-[10px] text-muted-foreground">Last Executed</p>
                <p className="mt-0.5 text-lg font-semibold tabular-nums">{instrument.lastPricePct.toFixed(2)}%</p>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/65 p-3">
                <p className="text-[10px] text-muted-foreground">Indicative Value</p>
                <p className="mt-0.5 text-lg font-semibold tabular-nums">{meta.indicativeValuePct.toFixed(2)}%</p>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/65 p-3">
                <p className="text-[10px] text-muted-foreground">Indicative YTM</p>
                <p className="mt-0.5 text-lg font-semibold text-primary tabular-nums">{instrument.ytmPct.toFixed(1)}%</p>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/65 p-3">
                <p className="text-[10px] text-muted-foreground">Bid-Ask Spread</p>
                <p className="mt-0.5 text-lg font-semibold tabular-nums">{spread}%</p>
              </div>
            </div>

            <div className="mt-5 flex gap-1.5 overflow-x-auto border-t border-border/60 pt-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {(
                [
                  { id: 'overview', label: 'Overview & DRR' },
                  { id: 'token', label: 'Token Structure' },
                  { id: 'legal', label: 'Legal Rights (LRMS)' },
                  { id: 'pricing', label: 'Pricing History' },
                  { id: 'activity', label: 'Order Depth' },
                ] as const
              ).map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={cn(
                    'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                    tab === t.id ? 'bg-primary text-white shadow-xs' : 'bg-muted/70 text-muted-foreground hover:text-foreground',
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </Card>

          {tab === 'overview' && (
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 text-xs dark:border-white/[0.11]">
              <h2 className="text-base font-semibold">Underlying DRR &amp; Investment Summary</h2>
              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Par Value / Total Supply</dt><dd className="mt-0.5 font-semibold tabular-nums">{formatMoney(instrument.parValue, instrument.currency)}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Available Supply</dt><dd className="mt-0.5 font-semibold tabular-nums">{formatMoney(instrument.availableUnits, instrument.currency)}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Originator</dt><dd className="mt-0.5 font-semibold">{meta.originator}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Maturity Date</dt><dd className="mt-0.5 font-semibold">{instrument.maturity}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Return Terms</dt><dd className="mt-0.5 font-semibold">{meta.couponNote}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Supported Mechanisms</dt><dd className="mt-0.5 font-semibold text-primary">{meta.supportedMechanisms.join(' · ')}</dd></div>
              </dl>
              <div className="flex items-start gap-2 rounded-xl border border-blue-500/20 bg-blue-500/[0.06] p-3 text-blue-900 dark:text-blue-200">
                <FileCheck2 className="mt-0.5 size-4 shrink-0" />
                <p>Evidence &amp; Enforceability (EaaS): <strong>{meta.eaasStatus}</strong> · Risk Grade: <strong>{instrument.rating}</strong>. Underlying DRR remains authoritative and read-only.</p>
              </div>
            </Card>
          )}

          {tab === 'token' && (
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 text-xs dark:border-white/[0.11]">
              <h2 className="text-base font-semibold">Digital Token Parameters &amp; Custody</h2>
              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Token Identifier</dt><dd className="mt-0.5 font-mono font-semibold text-primary">{meta.tokenId}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Contract Reference</dt><dd className="mt-0.5 font-mono font-semibold">{meta.contractAddress}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Network / Standard</dt><dd className="mt-0.5 font-semibold">{meta.network} · {meta.standard}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Custody Model</dt><dd className="mt-0.5 font-semibold">{meta.custodyModel}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5 sm:col-span-2"><dt className="text-muted-foreground">Settlement Model</dt><dd className="mt-0.5 font-semibold">{meta.settlementModel}</dd></div>
              </dl>
            </Card>
          )}

          {tab === 'legal' && (
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 text-xs dark:border-white/[0.11]">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-semibold"><Scale className="size-4 text-primary" /> Legal Rights, Restrictions &amp; LRMS</h2>
                <StatusBadge label={`LRMS: ${meta.lrmsStatus}`} tone={meta.lrmsStatus === 'Verified' ? 'success' : 'warning'} />
              </div>
              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">SPV / Security Trustee</dt><dd className="mt-0.5 font-semibold">{meta.spvTrustee}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Governing Law</dt><dd className="mt-0.5 font-semibold">{meta.governingLaw}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5 sm:col-span-2"><dt className="text-muted-foreground">Rights Represented</dt><dd className="mt-0.5 font-semibold">{meta.rightsScope}</dd></div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5 sm:col-span-2"><dt className="text-muted-foreground">Transfer Restrictions</dt><dd className="mt-0.5 font-medium text-muted-foreground">{meta.transferRestrictions}</dd></div>
              </dl>
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-3 text-amber-800 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p>Trading a token transfers the defined beneficial/contractual interest — it does not automatically assign legal title or enforcement rights without required consents and deeds.</p>
              </div>
            </Card>
          )}

          {tab === 'pricing' && (
            <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
              <h2 className="mb-3 text-base font-semibold">Historical Executed Price (% of Par)</h2>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={meta.priceHistory} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={v => `${v ?? 0}% par`} />
                    <Area type="monotone" dataKey="pricePct" name="Last Price" stroke="#0052ff" fill="#0052ff" fillOpacity={0.14} strokeWidth={2.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {tab === 'activity' && (
            <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
              <div className="border-b border-border/60 px-5 py-3.5"><h2 className="text-sm font-semibold">Live Order-Book Depth ({instrument.currency})</h2></div>
              <div className="grid sm:grid-cols-2">
                <Table>
                  <TableHeader><TableRow><TableHead>Bid (%)</TableHead><TableHead className="text-right">Size</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {instrument.bids.map(b => (
                      <TableRow key={b.pricePct}><TableCell className="font-mono text-xs font-semibold text-emerald-700">{b.pricePct.toFixed(2)}%</TableCell><TableCell className="text-right font-mono text-xs">{formatMoney(b.size, instrument.currency)}</TableCell></TableRow>
                    ))}
                  </TableBody>
                </Table>
                <Table>
                  <TableHeader><TableRow><TableHead>Ask (%)</TableHead><TableHead className="text-right">Size</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {instrument.asks.map(a => (
                      <TableRow key={a.pricePct}><TableCell className="font-mono text-xs font-semibold text-rose-600">{a.pricePct.toFixed(2)}%</TableCell><TableCell className="text-right font-mono text-xs">{formatMoney(a.size, instrument.currency)}</TableCell></TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </div>

        <div className="lg:col-span-4">
          <div className="sticky top-[96px] space-y-4">
            <Card className="glass-panel space-y-4 rounded-[22px] border border-white/85 p-5 dark:border-white/[0.12]">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-primary">Execution Ticket</p>
              <div className="space-y-2">
                <Button size="lg" className="h-10 w-full gap-1.5 rounded-full text-xs" onClick={() => onTradeNow(instrument.symbol, 'Buy')}>
                  <Repeat2 className="size-3.5" /> Buy {instrument.symbol}
                </Button>
                <Button size="sm" variant="outline" className="h-9 w-full rounded-full text-xs" onClick={() => onTradeNow(instrument.symbol, 'Sell')}>
                  Sell Eligible Position
                </Button>
                <Button size="sm" variant="ghost" className="h-9 w-full rounded-full text-xs text-primary" onClick={() => toast.success(`RFQ draft prepared for ${instrument.symbol}.`)}>
                  Request Institutional Quote (RFQ)
                </Button>
              </div>
              <div className="space-y-1.5 border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
                <p className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="size-3.5" /> Min order: {formatMoney(meta.minOrderNotional, instrument.currency)}</p>
                <p className="flex items-center gap-1.5"><Lock className="size-3.5 text-primary" /> {meta.settlementModel}</p>
                <p className="flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-primary" /> {meta.standard}</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
