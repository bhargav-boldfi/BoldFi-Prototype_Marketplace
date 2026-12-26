import { useState, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Bell,
  Bookmark,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Compass,
  Download,
  FileSignature,
  Gavel,
  KeyRound,
  Layers,
  Lock,
  Plus,
  Repeat2,
  Settings,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  formatMoneyExact,
  type TokenInstrument,
  type TokenTradeRecord,
} from '../types';
import { GlassTabBar } from '../glass-tab-bar';
import { StatusBadge } from '../ui-kit';
import {
  TOKEN_META_MAP,
  TRADING_VOLUME_SERIES,
  toUsdEq,
  type BlockPortfolioTradeItem,
  type CorporateActionItem,
  type CustodyWalletItem,
  type PriceAlertItem,
  type PrimaryOfferingItem,
  type RedemptionItem,
  type RfqRecord,
  type SettlementInstructionItem,
  type TokenAuctionItem,
  type TokenPositionItem,
  type TokenTransferItem,
  type TradeConfirmationItem,
  type TradeExceptionItem,
  type TradeOrderItem,
} from './trade-data';

export function TdtSubPageHeader({
  icon: Icon,
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="glass-panel rounded-[24px] border border-white/85 p-5 shadow-[0_18px_46px_-26px_rgba(15,23,42,0.24),inset_0_1px_0_rgba(255,255,255,0.95)] sm:p-6 dark:border-white/[0.11]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/12 to-cyan-400/12 text-primary shadow-xs">
            <Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>
            <h1 className="mt-0.5 text-xl font-semibold tracking-[-0.02em] sm:text-2xl">{title}</h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-[13px]">{description}</p>
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

/* ── 1. DISCOVER, MARKETS, WATCHLIST, PRICING DCF & MARKET ACTIVITY ────────── */
export function TradeDiscoverSuiteView({
  initialTab,
  instruments,
  trades,
  watchlist,
  alerts,
  onToggleWatch,
  onToggleAlert,
  onOpenAsset,
  onQuickTrade,
}: {
  initialTab: 'discover' | 'markets' | 'watchlist' | 'pricing' | 'market-activity';
  instruments: TokenInstrument[];
  trades: TokenTradeRecord[];
  watchlist: string[];
  alerts: PriceAlertItem[];
  onToggleWatch: (symbol: string) => void;
  onToggleAlert: (id: string) => void;
  onOpenAsset: (drrId: string) => void;
  onQuickTrade: (symbol: string) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const [dcfRate, setDcfRate] = useState(9);
  const [dcfMonths, setDcfMonths] = useState(3);
  const pvPct = (100 / Math.pow(1 + dcfRate / 100, dcfMonths / 12)).toFixed(2);

  return (
    <div className="space-y-6">
      <TdtSubPageHeader
        icon={Compass}
        eyebrow="Market Discovery & Price Transparency"
        title="Tokenised DRR Explorer & Pricing"
        description="Compare verified tokenised receivables, indicative valuations vs. executed prices, watchlists, and anonymised trade tape."
      >
        <div className="mt-5">
          <GlassTabBar
            layoutId="boldfi-trade-discover-tabs"
            size="sm"
            items={[
              { id: 'discover', label: 'All Instruments', active: tab === 'discover', onClick: () => setTab('discover') },
              { id: 'markets', label: 'Market Venues', active: tab === 'markets', onClick: () => setTab('markets') },
              { id: 'pricing', label: 'Pricing & DCF', active: tab === 'pricing', onClick: () => setTab('pricing') },
              { id: 'watchlist', label: 'Watchlist', badge: watchlist.length, active: tab === 'watchlist', onClick: () => setTab('watchlist') },
              { id: 'market-activity', label: 'Trade Tape', active: tab === 'market-activity', onClick: () => setTab('market-activity') },
            ]}
          />
        </div>
      </TdtSubPageHeader>

      {tab === 'discover' && (
        <div className="grid gap-4 md:grid-cols-2">
          {instruments.map(inst => {
            const meta = TOKEN_META_MAP[inst.symbol];
            const saved = watchlist.includes(inst.symbol);
            return (
              <Card key={inst.symbol} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-primary">{inst.symbol}</span>
                      <StatusBadge label={meta?.marketStatus ?? 'Trading Open'} tone={meta?.marketStatus === 'RFQ Only' ? 'warning' : 'success'} />
                    </div>
                    <h3 className="mt-1 text-sm font-semibold">{inst.name}</h3>
                    <p className="text-[11px] text-muted-foreground">{inst.issuer} · {inst.drrId}</p>
                  </div>
                  <button type="button" aria-label="Toggle watchlist" onClick={() => onToggleWatch(inst.symbol)} className="rounded-full p-1.5 hover:bg-muted">
                    <Bookmark className={cn('size-4', saved ? 'fill-primary text-primary' : 'text-muted-foreground')} />
                  </button>
                </div>
                <dl className="grid grid-cols-3 gap-2 border-t border-border/60 pt-3 text-[11px]">
                  <div><dt className="text-muted-foreground">Last Price</dt><dd className="font-semibold tabular-nums">{inst.lastPricePct.toFixed(2)}%</dd></div>
                  <div><dt className="text-muted-foreground">Ind. YTM</dt><dd className="font-semibold text-primary tabular-nums">{inst.ytmPct.toFixed(1)}%</dd></div>
                  <div><dt className="text-muted-foreground">Available</dt><dd className="font-semibold tabular-nums">{formatMoney(inst.availableUnits, inst.currency)}</dd></div>
                </dl>
                <div className="mt-auto flex gap-2 pt-1">
                  <Button size="xs" className="flex-1 rounded-full" onClick={() => onQuickTrade(inst.symbol)}>Trade</Button>
                  <Button size="xs" variant="outline" className="flex-1 rounded-full" onClick={() => onOpenAsset(inst.drrId)}>Details</Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'markets' && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { name: 'Secondary Order Book', pair: 'tDRR / USD · EUR', status: 'Trading Open', detail: 'Continuous price-time matching for whitelisted institutions.' },
            { name: 'Primary Issuance Desk', pair: 'New Series Offerings', status: 'Subscription Open', detail: 'Initial allocations via pro-rata or governed rules.' },
            { name: 'Institutional RFQ', pair: 'Bilateral / Multi-Dealer', status: 'Active', detail: 'Indicative and firm quotes for larger ticket sizes.' },
            { name: 'Block & Portfolio Cross', pair: 'Off-Book Confidential', status: 'Active', detail: 'Multi-DRR baskets and block trades.' },
            { name: 'Token Auction Venue', pair: 'Open / Sealed-Bid', status: 'Active', detail: 'Controlled competitive price discovery windows.' },
            { name: 'Redemption & Maturity', pair: 'Contractual Par Burn', status: 'Scheduled', detail: 'Amortization and final maturity cash-plus-burn settlement.' },
          ].map(v => (
            <Card key={v.name} className="glass-card space-y-2 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-sm">{v.name}</p>
                <StatusBadge label={v.status} tone="info" />
              </div>
              <p className="font-mono text-[11px] text-primary">{v.pair}</p>
              <p className="text-[11.5px] text-muted-foreground">{v.detail}</p>
            </Card>
          ))}
        </div>
      )}

      {tab === 'pricing' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 text-xs lg:col-span-5 dark:border-white/[0.11]">
            <h3 className="flex items-center gap-2 text-base font-semibold"><Calculator className="size-4 text-primary" /> Indicative Discounted Cash-Flow (PV)</h3>
            <p className="text-[11.5px] text-muted-foreground">Conceptual single-bullet model: <code>PV = CF / (1 + r)^t</code> — distinct from executable bid/ask quotes.</p>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between"><Label className="text-xs">Discount Rate (r)</Label><span className="font-mono font-semibold text-primary">{dcfRate}%</span></div>
                <input type="range" min={3} max={24} value={dcfRate} onChange={e => setDcfRate(Number(e.target.value))} className="mt-1 w-full accent-primary" />
              </div>
              <div>
                <div className="flex justify-between"><Label className="text-xs">Time to Maturity (months)</Label><span className="font-mono font-semibold text-primary">{dcfMonths} mo</span></div>
                <input type="range" min={1} max={18} value={dcfMonths} onChange={e => setDcfMonths(Number(e.target.value))} className="mt-1 w-full accent-primary" />
              </div>
            </div>
            <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-4">
              <p className="text-[10.5px] text-muted-foreground">Modelled Indicative Value (% Par)</p>
              <p className="mt-0.5 text-3xl font-semibold text-primary tabular-nums">{pvPct}%</p>
            </div>
          </Card>

          <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 lg:col-span-7 dark:border-white/[0.11]">
            <div className="border-b border-border/60 px-5 py-4"><h3 className="text-sm font-semibold">Indicative Value vs. Executable Market</h3></div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Symbol</TableHead>
                  <TableHead className="text-right">Best Bid</TableHead>
                  <TableHead className="text-right">Best Ask</TableHead>
                  <TableHead className="text-right">Last</TableHead>
                  <TableHead className="text-right">Indicative</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {instruments.map(inst => (
                  <TableRow key={inst.symbol}>
                    <TableCell className="font-mono text-xs font-semibold text-primary">{inst.symbol}</TableCell>
                    <TableCell className="text-right font-mono text-xs text-emerald-700">{inst.bids[0]?.pricePct.toFixed(2) ?? '—'}%</TableCell>
                    <TableCell className="text-right font-mono text-xs text-rose-600">{inst.asks[0]?.pricePct.toFixed(2) ?? '—'}%</TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold">{inst.lastPricePct.toFixed(2)}%</TableCell>
                    <TableCell className="text-right font-mono text-xs text-muted-foreground">{TOKEN_META_MAP[inst.symbol]?.indicativeValuePct.toFixed(2)}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}

      {tab === 'watchlist' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
            <h3 className="text-sm font-semibold">Saved Instruments</h3>
            {watchlist.length === 0 ? (
              <p className="text-muted-foreground">No instruments saved yet.</p>
            ) : (
              instruments.filter(i => watchlist.includes(i.symbol)).map(inst => (
                <div key={inst.symbol} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/65 px-4 py-3">
                  <div>
                    <p className="font-mono font-semibold text-primary">{inst.symbol}</p>
                    <p className="text-[11px] text-muted-foreground">{inst.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold">{inst.lastPricePct.toFixed(2)}%</span>
                    <Button size="xs" className="rounded-full" onClick={() => onQuickTrade(inst.symbol)}>Trade</Button>
                  </div>
                </div>
              ))
            )}
          </Card>

          <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
            <h3 className="flex items-center gap-2 text-sm font-semibold"><Bell className="size-4 text-primary" /> Price &amp; Liquidity Alerts</h3>
            {alerts.map(a => (
              <div key={a.id} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/65 px-4 py-3">
                <div>
                  <p className="font-mono font-semibold text-primary">{a.symbol}</p>
                  <p className="text-[11px] text-muted-foreground">{a.condition} · {a.channel}</p>
                </div>
                <Button size="xs" variant="outline" className="rounded-full" onClick={() => onToggleAlert(a.id)}>
                  {a.active ? 'Active' : 'Paused'}
                </Button>
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab === 'market-activity' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <div className="border-b border-border/60 px-5 py-4">
            <h3 className="text-sm font-semibold">Anonymised Market Trade Tape</h3>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trade Ref</TableHead>
                <TableHead>Instrument</TableHead>
                <TableHead>Side</TableHead>
                <TableHead className="text-right">Price (% Par)</TableHead>
                <TableHead className="text-right">Notional</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trades.map(t => (
                <TableRow key={t.id}>
                  <TableCell className="font-mono text-xs text-primary">{t.id}</TableCell>
                  <TableCell className="font-mono text-xs font-semibold">{t.symbol}</TableCell>
                  <TableCell><StatusBadge label={t.side} tone={t.side === 'Buy' ? 'success' : 'warning'} /></TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums">{t.pricePct.toFixed(2)}%</TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">{formatMoneyExact(t.notional, t.currency)}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{t.at}</TableCell>
                  <TableCell><StatusBadge label={t.status} tone={t.status === 'Settled' ? 'success' : 'info'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}

/* ── 2. PRIMARY SUBSCRIPTIONS, RFQ, BLOCK/PORTFOLIO & AUCTIONS ─────────────── */
export function TradeMechanismsView({
  initialTab,
  offerings,
  rfqs,
  blocks,
  auctions,
  onAcceptRfq,
}: {
  initialTab: 'subscribe' | 'rfq' | 'block-trades' | 'auctions';
  offerings: PrimaryOfferingItem[];
  rfqs: RfqRecord[];
  blocks: BlockPortfolioTradeItem[];
  auctions: TokenAuctionItem[];
  onAcceptRfq: (id: string) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const [subTarget, setSubTarget] = useState<PrimaryOfferingItem | null>(null);
  const [subAmount, setSubAmount] = useState('500000');
  const [rfqOpen, setRfqOpen] = useState(false);
  const [rfqSymbol, setRfqSymbol] = useState('tDRR-74109');
  const [rfqSide, setRfqSide] = useState<'Buy' | 'Sell'>('Buy');
  const [rfqQty, setRfqQty] = useState('1000000');
  const [extraRfqs, setExtraRfqs] = useState<RfqRecord[]>([]);
  const [bidTarget, setBidTarget] = useState<TokenAuctionItem | null>(null);
  const [bidPct, setBidPct] = useState('96.50');

  return (
    <div className="space-y-6">
      <TdtSubPageHeader
        icon={Gavel}
        eyebrow="Execution Mechanisms"
        title="Subscriptions, RFQ, Block & Auctions"
        description="Distinct execution venues for new primary issuance, bilateral quotes, confidential off-book blocks, and competitive auctions."
        actions={
          tab === 'rfq' ? (
            <Button size="sm" className="h-9 gap-1.5 rounded-full text-xs font-semibold" onClick={() => setRfqOpen(true)}>
              <Plus className="size-3.5" /> New RFQ
            </Button>
          ) : undefined
        }
      >
        <div className="mt-5">
          <GlassTabBar
            layoutId="boldfi-trade-mech-tabs"
            size="sm"
            items={[
              { id: 'subscribe', label: 'Primary Subscriptions', badge: offerings.length, active: tab === 'subscribe', onClick: () => setTab('subscribe') },
              { id: 'rfq', label: 'RFQ & Quotes', badge: rfqs.length + extraRfqs.length, active: tab === 'rfq', onClick: () => setTab('rfq') },
              { id: 'block-trades', label: 'Block & Portfolio', badge: blocks.length, active: tab === 'block-trades', onClick: () => setTab('block-trades') },
              { id: 'auctions', label: 'Token Auctions', badge: auctions.length, active: tab === 'auctions', onClick: () => setTab('auctions') },
            ]}
          />
        </div>
      </TdtSubPageHeader>

      {tab === 'subscribe' && (
        <div className="grid gap-4 md:grid-cols-2">
          {offerings.map(o => {
            const fillPct = Math.min(100, Math.round((o.subscribedAmount / Math.max(1, o.targetAmount)) * 100));
            return (
              <Card key={o.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] font-bold text-primary">{o.id} · {o.symbol}</p>
                    <h3 className="mt-0.5 text-sm font-semibold">{o.title}</h3>
                  </div>
                  <StatusBadge label={o.status} tone={o.status === 'Oversubscribed' ? 'warning' : 'success'} />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-foreground">Subscribed: {formatMoney(o.subscribedAmount, o.currency)}</span>
                    <span className="font-semibold tabular-nums">{fillPct}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${fillPct}%` }} /></div>
                </div>
                <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
                  <div><dt className="text-muted-foreground">Allocation Rule</dt><dd className="font-semibold">{o.allocationMethod}</dd></div>
                  <div><dt className="text-muted-foreground">Price / YTM</dt><dd className="font-semibold">{o.unitPricePct}% · {o.indicativeYieldPct}%</dd></div>
                  <div><dt className="text-muted-foreground">Min / Max</dt><dd>{formatMoney(o.minTicket, o.currency)}–{formatMoney(o.maxTicket, o.currency)}</dd></div>
                  <div><dt className="text-muted-foreground">Closes</dt><dd>{o.windowCloses.split('·')[0]}</dd></div>
                </dl>
                <Button size="xs" className="mt-auto w-full rounded-full" onClick={() => { setSubTarget(o); setSubAmount(String(o.minTicket)); }}>
                  <Plus className="mr-1 size-3" /> Apply for Allocation
                </Button>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'rfq' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>RFQ / Symbol</TableHead>
                <TableHead>Side &amp; Qty</TableHead>
                <TableHead>Counterparty</TableHead>
                <TableHead>Quote Type</TableHead>
                <TableHead className="text-right">Quoted %</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...extraRfqs, ...rfqs].map(r => (
                <TableRow key={r.id}>
                  <TableCell><p className="font-mono text-xs font-semibold text-primary">{r.id}</p><p className="font-mono text-[10.5px] text-muted-foreground">{r.symbol}</p></TableCell>
                  <TableCell className="text-xs font-semibold">{r.side} {formatMoney(r.quantity, r.currency)}</TableCell>
                  <TableCell className="text-xs">{r.counterparty}</TableCell>
                  <TableCell><StatusBadge label={r.quoteType} tone={r.quoteType === 'Firm' ? 'success' : 'warning'} /></TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold">{r.quotedPricePct?.toFixed(2) ?? '—'}%</TableCell>
                  <TableCell><StatusBadge label={r.status} tone={r.status === 'Accepted' ? 'success' : 'info'} /></TableCell>
                  <TableCell className="text-right">
                    {r.status !== 'Accepted' ? (
                      <Button size="xs" className="rounded-full" disabled={r.quoteType !== 'Firm'} onClick={() => onAcceptRfq(r.id)}>
                        {r.quoteType === 'Firm' ? 'Accept Firm Quote' : 'Indicative Only'}
                      </Button>
                    ) : (
                      <CheckCircle2 className="ml-auto size-4 text-emerald-600" />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {tab === 'block-trades' && (
        <div className="grid gap-4 md:grid-cols-2">
          {blocks.map(b => (
            <Card key={b.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[11px] font-bold text-primary">{b.id} · {b.type}</p>
                  <h3 className="mt-0.5 text-sm font-semibold">{b.title}</h3>
                </div>
                <StatusBadge label={b.status} tone="warning" />
              </div>
              <p className="text-[11.5px] text-muted-foreground">{b.allocationSummary}</p>
              <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
                <div><dt className="text-muted-foreground">Notional</dt><dd className="font-semibold tabular-nums">{formatMoneyExact(b.notional, b.currency)}</dd></div>
                <div><dt className="text-muted-foreground">Agreed Price</dt><dd className="font-semibold text-primary">{b.agreedPricePct}% par</dd></div>
                <div className="col-span-2"><dt className="text-muted-foreground">Counterparty</dt><dd className="font-medium">{b.counterparty}</dd></div>
              </dl>
            </Card>
          ))}
        </div>
      )}

      {tab === 'auctions' && (
        <div className="grid gap-4 md:grid-cols-2">
          {auctions.map(a => (
            <Card key={a.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[11px] font-bold text-primary">{a.id} · {a.symbol}</p>
                  <h3 className="mt-0.5 text-sm font-semibold">{a.mechanism} Token Auction</h3>
                </div>
                <StatusBadge label={a.status} tone={a.status === 'Open' ? 'success' : 'warning'} />
              </div>
              <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
                <div><dt className="text-muted-foreground">Notional</dt><dd className="font-semibold tabular-nums">{formatMoney(a.notional, a.currency)}</dd></div>
                <div><dt className="text-muted-foreground">Reserve</dt><dd className="font-semibold">{a.reservePct}% par</dd></div>
                <div><dt className="text-muted-foreground">Qualified Bidders</dt><dd className="font-semibold">{a.qualifiedBidders}</dd></div>
                <div><dt className="text-muted-foreground">Closes</dt><dd>{a.closesAt.split('·')[0]}</dd></div>
              </dl>
              <Button size="xs" className="w-full rounded-full" disabled={a.status !== 'Open'} onClick={() => { setBidTarget(a); setBidPct(String(a.reservePct + 0.25)); }}>
                {a.status === 'Open' ? 'Place Sealed Bid' : 'Closed'}
              </Button>
            </Card>
          ))}
        </div>
      )}

      {/* Primary Subscription Modal */}
      <Dialog open={subTarget !== null} onOpenChange={v => !v && setSubTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Apply for Primary Allocation</DialogTitle>
            <DialogDescription className="text-xs">
              {subTarget?.id} · {subTarget?.symbol} — {subTarget?.title}
            </DialogDescription>
          </DialogHeader>
          {subTarget && (
            <div className="space-y-3 py-1 text-xs">
              <div className="space-y-1">
                <Label>Subscription Amount ({subTarget.currency})</Label>
                <Input value={subAmount} onChange={e => setSubAmount(e.target.value)} className="h-9 font-mono text-xs" />
                <p className="text-[10.5px] text-muted-foreground">Allowed ticket: {formatMoney(subTarget.minTicket, subTarget.currency)} – {formatMoney(subTarget.maxTicket, subTarget.currency)}</p>
              </div>
              <p className="rounded-xl border border-primary/25 bg-primary/8 p-3 text-[11px]">
                Token subscription establishes a recorded economic position under the offering memorandum; legal title follows SPV deed rules.
              </p>
            </div>
          )}
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setSubTarget(null)}>Cancel</Button>
            <Button size="sm" onClick={() => {
              const amt = Number(subAmount.replace(/[^0-9.]/g, '')) || 0;
              if (!subTarget || amt < subTarget.minTicket) { toast.error(`Minimum ticket is ${subTarget?.minTicket.toLocaleString('en-US')}.`); return; }
              toast.success(`Subscription submitted on ${subTarget.id} (${formatMoneyExact(amt, subTarget.currency)}).`);
              setSubTarget(null);
            }}>Submit Subscription</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Token RFQ Modal */}
      <Dialog open={rfqOpen} onOpenChange={v => !v && setRfqOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Submit Institutional Token RFQ</DialogTitle>
            <DialogDescription className="text-xs">Request firm two-way quotes from approved liquidity desks.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Symbol</Label><Input value={rfqSymbol} onChange={e => setRfqSymbol(e.target.value)} className="h-9 font-mono text-xs" /></div>
              <div className="space-y-1">
                <Label>Side</Label>
                <Select value={rfqSide} onValueChange={v => setRfqSide(v as 'Buy' | 'Sell')}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="Buy">Buy</SelectItem><SelectItem value="Sell">Sell</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1"><Label>Notional Quantity (USD)</Label><Input value={rfqQty} onChange={e => setRfqQty(e.target.value)} className="h-9 font-mono text-xs" /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setRfqOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={() => {
              const qty = Math.max(0, Number(rfqQty.replace(/[^0-9.]/g, '')) || 0);
              if (qty < 100_000) { toast.error('Minimum institutional RFQ size is 100,000.'); return; }
              setExtraRfqs(prev => [{
                id: `RFQ-${700 + Math.floor(Math.random() * 200)}`,
                symbol: rfqSymbol.trim() || 'tDRR-74109',
                drrId: rfqSymbol.trim() === 'tDRR-88298' ? 'DRR-88298' : 'DRR-74109',
                side: rfqSide,
                quantity: qty,
                currency: 'USD',
                targetPricePct: 96.4,
                counterparty: 'Liquidity Desk Pool',
                quoteType: 'Indicative',
                expiry: '29 Dec · 17:00 UTC',
                status: 'Evaluation',
              }, ...prev]);
              toast.success('Token RFQ routed to liquidity providers.');
              setRfqOpen(false);
            }}>Submit RFQ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Auction Bid Modal */}
      <Dialog open={bidTarget !== null} onOpenChange={v => !v && setBidTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Place Auction Bid</DialogTitle>
            <DialogDescription className="text-xs">
              {bidTarget?.id} · {bidTarget?.symbol} (Reserve {bidTarget?.reservePct}% par)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1"><Label>Bid Price (% of Par)</Label><Input value={bidPct} onChange={e => setBidPct(e.target.value)} className="h-9 font-mono text-xs" /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setBidTarget(null)}>Cancel</Button>
            <Button size="sm" onClick={() => {
              const p = Number(bidPct) || 0;
              if (!bidTarget || p < bidTarget.reservePct) { toast.error(`Bid must meet or exceed reserve (${bidTarget?.reservePct}%).`); return; }
              toast.success(`Sealed bid recorded on ${bidTarget.id} at ${p.toFixed(2)}% par.`);
              setBidTarget(null);
            }}>Confirm Bid</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── 3. ORDERS, EXECUTIONS & CONFIRMATIONS ─────────────────────────────────── */
export function TradeOrdersConfirmView({
  initialTab,
  orders,
  confirmations,
  onCancelOrder,
  onAckConfirm,
}: {
  initialTab: 'orders' | 'executions' | 'confirmations';
  orders: TradeOrderItem[];
  confirmations: TradeConfirmationItem[];
  onCancelOrder: (id: string) => void;
  onAckConfirm: (id: string) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  return (
    <div className="space-y-6">
      <TdtSubPageHeader
        icon={ClipboardList}
        eyebrow="Order Management & Confirmations"
        title="Orders, Executions & Trade Confirmations"
        description="Manage live orders, TSAS authorizations, and immutable counterparty trade confirmations."
      >
        <div className="mt-5">
          <GlassTabBar
            layoutId="boldfi-trade-orders-tabs"
            size="sm"
            items={[
              { id: 'orders', label: 'Orders', badge: orders.length, active: tab !== 'confirmations', onClick: () => setTab('orders') },
              { id: 'confirmations', label: 'Confirmations', badge: confirmations.length, active: tab === 'confirmations', onClick: () => setTab('confirmations') },
            ]}
          />
        </div>
      </TdtSubPageHeader>

      {tab !== 'confirmations' ? (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order / Symbol</TableHead>
                <TableHead>Side &amp; Type</TableHead>
                <TableHead className="text-right">Qty (Filled)</TableHead>
                <TableHead className="text-right">Limit %</TableHead>
                <TableHead>Approval</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map(o => (
                <TableRow key={o.id}>
                  <TableCell><p className="font-mono text-xs font-semibold text-primary">{o.id}</p><p className="font-mono text-[10.5px] text-muted-foreground">{o.symbol}</p></TableCell>
                  <TableCell className="text-xs">{o.side} · {o.orderType} ({o.timeInForce})</TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums">{formatMoney(o.quantity, o.currency)} ({formatMoney(o.filledQty, o.currency)})</TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums">{o.limitPricePct.toFixed(2)}%</TableCell>
                  <TableCell><StatusBadge label={o.approvalStatus} tone={o.approvalStatus === 'Approved' ? 'success' : 'warning'} /></TableCell>
                  <TableCell><StatusBadge label={o.status} tone={o.status === 'Cancelled' ? 'danger' : 'info'} /></TableCell>
                  <TableCell className="text-right">
                    {o.status !== 'Cancelled' && o.status !== 'Filled' && (
                      <Button size="xs" variant="ghost" className="rounded-full text-rose-600" onClick={() => onCancelOrder(o.id)}>Cancel</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Confirmation / Exec</TableHead>
                <TableHead>Counterparties</TableHead>
                <TableHead className="text-right">Notional @ %</TableHead>
                <TableHead>Settle Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {confirmations.map(c => (
                <TableRow key={c.id}>
                  <TableCell><p className="font-mono text-xs font-semibold text-primary">{c.id} v{c.version}</p><p className="font-mono text-[10.5px] text-muted-foreground">{c.executionId} · {c.symbol}</p></TableCell>
                  <TableCell className="text-xs">{c.buyer} ← {c.seller}</TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">{formatMoney(c.quantity, c.currency)} @ {c.pricePct.toFixed(2)}%</TableCell>
                  <TableCell className="text-xs">{c.settlementDate}</TableCell>
                  <TableCell><StatusBadge label={c.status} tone={c.status === 'Settled' ? 'success' : 'info'} /></TableCell>
                  <TableCell className="text-right">
                    {c.status === 'Sent to Counterparty' ? (
                      <Button size="xs" className="gap-1 rounded-full" onClick={() => onAckConfirm(c.id)}>
                        <FileSignature className="size-3" /> Acknowledge
                      </Button>
                    ) : (
                      <CheckCircle2 className="ml-auto size-4 text-emerald-600" />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}

/* ── 4. 3-LEG SETTLEMENT, CUSTODY, TRANSFERS & REDEMPTIONS ─────────────────── */
export function TradeSettlementCustodyView({
  initialTab,
  settlements,
  wallets,
  transfers,
  redemptions,
  onCompleteSettlement,
}: {
  initialTab: 'settlement' | 'custody' | 'transfers' | 'redemptions';
  settlements: SettlementInstructionItem[];
  wallets: CustodyWalletItem[];
  transfers: TokenTransferItem[];
  redemptions: RedemptionItem[];
  onCompleteSettlement: (id: string) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  return (
    <div className="space-y-6">
      <TdtSubPageHeader
        icon={Wallet}
        eyebrow="Cash · Token · Legal Rights Settlement"
        title="Settlement, Custody & Redemptions"
        description="Coordinate all three settlement legs independently so cash confirmation, token transfer, and LRMS updates remain strictly reconciled."
      >
        <div className="mt-5 flex flex-wrap gap-1.5">
          {(
            [
              { id: 'settlement', label: `Settlement (${settlements.length})` },
              { id: 'custody', label: `Custody Wallets (${wallets.length})` },
              { id: 'transfers', label: `Token Transfers (${transfers.length})` },
              { id: 'redemptions', label: `Redemptions (${redemptions.length})` },
            ] as const
          ).map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                tab === t.id ? 'bg-primary text-white shadow-xs' : 'bg-white/75 text-muted-foreground hover:text-foreground dark:bg-white/[0.06]',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </TdtSubPageHeader>

      {tab === 'settlement' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="size-4 shrink-0" />
            Off-chain cash + on-chain token legs are tracked separately — not labelled atomic DvP unless technically &amp; legally linked.
          </div>
          {settlements.map(s => (
            <Card key={s.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-bold text-primary">{s.id} · {s.symbol} · {s.model}</p>
                  <p className="text-sm font-semibold">{formatMoney(s.quantity, s.currency)} · Net Cash {formatMoneyExact(s.netCash, s.currency)}</p>
                </div>
                <StatusBadge label={s.status} tone={s.status === 'Settled' ? 'success' : 'warning'} />
              </div>
              <div className="grid gap-2.5 border-t border-border/60 pt-3 sm:grid-cols-3">
                <div className="rounded-xl bg-muted/40 p-3"><p className="text-[10px] text-muted-foreground">Cash Leg</p><StatusBadge label={s.cashLeg} tone={s.cashLeg === 'Confirmed' ? 'success' : 'warning'} className="mt-1" /></div>
                <div className="rounded-xl bg-muted/40 p-3"><p className="text-[10px] text-muted-foreground">Token Leg</p><StatusBadge label={s.tokenLeg} tone={s.tokenLeg === 'Confirmed' ? 'success' : 'warning'} className="mt-1" /></div>
                <div className="rounded-xl bg-muted/40 p-3"><p className="text-[10px] text-muted-foreground">Legal / LRMS Leg</p><StatusBadge label={s.legalLeg} tone={s.legalLeg === 'LRMS Updated' ? 'success' : 'warning'} className="mt-1" /></div>
              </div>
              {s.status !== 'Settled' && (
                <Button size="xs" className="gap-1.5 rounded-full" onClick={() => onCompleteSettlement(s.id)}>
                  <KeyRound className="size-3" /> Complete Token &amp; LRMS Reconciliation
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === 'custody' && (
        <div className="grid gap-4 md:grid-cols-2">
          {wallets.map(w => (
            <Card key={w.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-sm">{w.name}</p>
                  <p className="font-mono text-[11px] text-primary">{w.address} · {w.network}</p>
                </div>
                <StatusBadge label={w.whitelisted ? 'Whitelisted' : 'Review'} tone={w.whitelisted ? 'success' : 'warning'} />
              </div>
              <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
                <div><dt className="text-muted-foreground">Custodian</dt><dd className="font-medium">{w.custodian}</dd></div>
                <div><dt className="text-muted-foreground">Control</dt><dd className="font-medium">{w.signers}</dd></div>
                <div><dt className="text-muted-foreground">Available (USD Eq.)</dt><dd className="font-semibold tabular-nums">{formatMoney(w.availableUsdEq, 'USD')}</dd></div>
                <div><dt className="text-muted-foreground">Locked (USD Eq.)</dt><dd className="font-semibold tabular-nums">{formatMoney(w.lockedUsdEq, 'USD')}</dd></div>
              </dl>
            </Card>
          ))}
        </div>
      )}

      {tab === 'transfers' && (
        <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transfer / Symbol</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Route</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead>Consent</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transfers.map(tr => (
                <TableRow key={tr.id}>
                  <TableCell><p className="font-mono text-xs font-semibold text-primary">{tr.id}</p><p className="font-mono text-[10.5px] text-muted-foreground">{tr.symbol}</p></TableCell>
                  <TableCell className="text-xs">{tr.category}</TableCell>
                  <TableCell className="font-mono text-[11px]">{tr.fromWallet} → {tr.toWallet}</TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold">{tr.quantity.toLocaleString()}</TableCell>
                  <TableCell><StatusBadge label={tr.consentStatus} tone={tr.consentStatus === 'Cleared' ? 'success' : 'warning'} /></TableCell>
                  <TableCell><StatusBadge label={tr.status} tone={tr.status === 'Completed' ? 'success' : 'info'} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {tab === 'redemptions' && (
        <div className="grid gap-4 md:grid-cols-2">
          {redemptions.map(r => (
            <Card key={r.id} className="glass-card space-y-3 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[11px] font-bold text-primary">{r.id} · {r.symbol}</p>
                  <h3 className="mt-0.5 text-sm font-semibold">{r.type}</h3>
                </div>
                <StatusBadge label={r.status} tone="info" />
              </div>
              <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-[11px]">
                <div><dt className="text-muted-foreground">Principal Due</dt><dd className="font-semibold tabular-nums">{formatMoneyExact(r.principalDue, r.currency)}</dd></div>
                <div><dt className="text-muted-foreground">Coupon / Accrued</dt><dd className="font-semibold tabular-nums">{formatMoneyExact(r.couponDue, r.currency)}</dd></div>
                <div><dt className="text-muted-foreground">Payment Date</dt><dd>{r.paymentDate}</dd></div>
                <div><dt className="text-muted-foreground">Token Burn</dt><dd className="font-medium text-amber-700 dark:text-amber-300">{r.burnStatus}</dd></div>
              </dl>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── 5. POSITIONS, PORTFOLIO, CORPORATE ACTIONS, ANALYTICS, OPS & REPORTS ──── */
export function TradePortfolioOpsView({
  initialTab,
  positions,
  actions,
  exceptions,
  onResolveException,
  onOpenAsset,
}: {
  initialTab: 'positions' | 'portfolio' | 'corporate-actions' | 'analytics' | 'notifications' | 'operations' | 'settings' | 'reports';
  positions: TokenPositionItem[];
  actions: CorporateActionItem[];
  exceptions: TradeExceptionItem[];
  onResolveException: (id: string) => void;
  onOpenAsset: (drrId: string) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const totalCostUsd = positions.reduce((s, p) => s + toUsdEq((p.heldQty * p.avgCostPct) / 100, p.currency), 0);
  const totalValUsd = positions.reduce((s, p) => s + toUsdEq((p.heldQty * p.indicativePct) / 100, p.currency), 0);

  const exportCsv = () => {
    const csv = ['Symbol,DRR,Held,AvgCostPct,IndicativePct', ...positions.map(p => `${p.symbol},${p.drrId},${p.heldQty},${p.avgCostPct},${p.indicativePct}`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'boldfi-tdrr-positions.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Tokenised positions exported to CSV.');
  };

  return (
    <div className="space-y-6">
      <TdtSubPageHeader
        icon={TrendingUp}
        eyebrow="Holdings · Lifecycle · Controls"
        title="Positions, Portfolio & Operations"
        description="Track held tokenised DRRs, unrealised valuation, corporate actions, volume analytics, settlement exceptions, and reports."
        actions={
          <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full bg-white/80 text-xs font-semibold" onClick={exportCsv}>
            <Download className="size-3.5 text-primary" /> Export Positions
          </Button>
        }
      >
        <div className="mt-5 flex flex-wrap gap-1.5">
          {(
            [
              { id: 'positions', label: 'Positions' },
              { id: 'corporate-actions', label: 'Corporate Actions' },
              { id: 'analytics', label: 'Analytics' },
              { id: 'operations', label: `Exceptions (${exceptions.filter(e => e.status !== 'Resolved').length})` },
              { id: 'settings', label: 'Settings' },
            ] as const
          ).map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                tab === t.id ? 'bg-primary text-white shadow-xs' : 'bg-white/75 text-muted-foreground hover:text-foreground dark:bg-white/[0.06]',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </TdtSubPageHeader>

      {(tab === 'positions' || tab === 'portfolio' || tab === 'reports') && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="glass-card rounded-2xl border p-4"><p className="text-[10.5px] text-muted-foreground">Acquisition Cost (USD Eq.)</p><p className="mt-0.5 text-xl font-semibold tabular-nums">{formatMoney(totalCostUsd, 'USD')}</p></Card>
            <Card className="glass-card rounded-2xl border p-4"><p className="text-[10.5px] text-muted-foreground">Indicative Value (USD Eq.)</p><p className="mt-0.5 text-xl font-semibold text-primary tabular-nums">{formatMoney(totalValUsd, 'USD')}</p></Card>
            <Card className="glass-card rounded-2xl border p-4"><p className="text-[10.5px] text-muted-foreground">Unrealised Change</p><p className="mt-0.5 text-xl font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">+{formatMoney(totalValUsd - totalCostUsd, 'USD')}</p></Card>
          </div>
          <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Symbol / DRR</TableHead>
                  <TableHead className="text-right">Held (Locked)</TableHead>
                  <TableHead className="text-right">Avg Cost</TableHead>
                  <TableHead className="text-right">Indicative</TableHead>
                  <TableHead>Maturity</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {positions.map(p => (
                  <TableRow key={p.symbol} className="cursor-pointer hover:bg-muted/35" onClick={() => onOpenAsset(p.drrId)}>
                    <TableCell><p className="font-mono text-xs font-semibold text-primary">{p.symbol}</p><p className="text-[11px] text-muted-foreground">{p.name}</p></TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">{formatMoney(p.heldQty, p.currency)} ({formatMoney(p.lockedQty, p.currency)})</TableCell>
                    <TableCell className="text-right font-mono text-xs">{p.avgCostPct.toFixed(2)}%</TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold text-primary">{p.indicativePct.toFixed(2)}%</TableCell>
                    <TableCell className="text-xs">{p.maturityDate}</TableCell>
                    <TableCell><StatusBadge label={p.status} tone={p.status === 'Performing' ? 'success' : 'warning'} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}

      {tab === 'corporate-actions' && (
        <div className="grid gap-4 md:grid-cols-2">
          {actions.map(a => (
            <Card key={a.id} className="glass-card space-y-2.5 rounded-2xl border border-white/85 p-5 text-xs dark:border-white/[0.11]">
              <div className="flex items-start justify-between">
                <div><p className="font-mono text-[11px] font-bold text-primary">{a.id} · {a.symbol}</p><h3 className="mt-0.5 text-sm font-semibold">{a.type}</h3></div>
                <StatusBadge label={a.status} tone={a.status === 'Action Required' ? 'warning' : 'info'} />
              </div>
              <p className="text-muted-foreground">{a.amountLabel}</p>
              <p className="text-[11px] text-muted-foreground">Record: {a.recordDate} · Pay/Vote: {a.payDate}</p>
            </Card>
          ))}
        </div>
      )}

      {tab === 'analytics' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <h3 className="mb-3 text-sm font-semibold">Daily Traded Volume ($K)</h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={TRADING_VOLUME_SERIES} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={v => `$${v ?? 0}K`} />
                  <Bar dataKey="volumeK" name="Volume" fill="#0052ff" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
            <h3 className="mb-3 text-sm font-semibold">Average Bid-Ask Spread (bps)</h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={TRADING_VOLUME_SERIES} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={v => `${v ?? 0} bps`} />
                  <Area type="monotone" dataKey="avgSpreadBps" name="Avg Spread" stroke="#10b981" fill="#10b981" fillOpacity={0.14} strokeWidth={2.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {(tab === 'operations' || tab === 'notifications') && (
        <div className="space-y-3">
          {exceptions.map(e => (
            <Card key={e.id} className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/85 p-4 text-xs dark:border-white/[0.11]">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <ShieldAlert className="size-4 text-amber-600" />
                  <span className="font-mono font-semibold text-primary">{e.id} · {e.tradeRef}</span>
                  <StatusBadge label={e.leg} tone="warning" />
                </div>
                <p className="text-muted-foreground">{e.summary}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={e.status} tone={e.status === 'Resolved' ? 'success' : 'warning'} />
                {e.status !== 'Resolved' && <Button size="xs" className="rounded-full" onClick={() => onResolveException(e.id)}>Resolve</Button>}
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <Card className="glass-card space-y-3 rounded-2xl border border-white/85 p-6 text-xs dark:border-white/[0.11]">
          <h3 className="flex items-center gap-2 text-base font-semibold"><Settings className="size-4 text-primary" /> Trading Desk Controls &amp; Limits</h3>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Self-Trade Prevention</dt><dd className="mt-0.5 font-semibold text-emerald-700">Enabled (Entity-level)</dd></div>
            <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Price Collar Guard</dt><dd className="mt-0.5 font-semibold">±3.5% vs. indicative mark</dd></div>
            <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">TSAS Dual Sign-Off</dt><dd className="mt-0.5 font-semibold">Required above $500K notional</dd></div>
            <div className="rounded-xl border border-border/60 bg-background/65 p-3.5"><dt className="text-muted-foreground">Whitelisted Custody</dt><dd className="mt-0.5 font-semibold">ERC-3643 verified vaults only</dd></div>
          </dl>
        </Card>
      )}
    </div>
  );
}
