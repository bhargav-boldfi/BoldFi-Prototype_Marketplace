import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Repeat2,
  ShieldCheck,
  Wallet,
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
  type InstitutionalUser,
  type TokenInstrument,
  type TokenTradeRecord,
  type WalletAccount,
} from '../types';
import { GlassTabBar } from '../glass-tab-bar';
import { PageShell, StatusBadge } from '../ui-kit';
import { TradeAssetDetail } from './trade-asset-detail';
import {
  BLOCK_PORTFOLIO_TRADES,
  CORPORATE_ACTIONS,
  INITIAL_ALERTS,
  INITIAL_CONFIRMATIONS,
  INITIAL_CUSTODY_WALLETS,
  INITIAL_OPEN_ORDERS,
  INITIAL_RFQS,
  INITIAL_SETTLEMENTS,
  INITIAL_TRADE_EXCEPTIONS,
  PRIMARY_OFFERINGS,
  REDEMPTION_RECORDS,
  TOKEN_AUCTIONS,
  TOKEN_META_MAP,
  TOKEN_POSITIONS,
  TOKEN_TRANSFERS,
  toUsdEq,
  type TradeOrderItem,
} from './trade-data';
import {
  TdtSubPageHeader,
  TradeDiscoverSuiteView,
  TradeMechanismsView,
  TradeOrdersConfirmView,
  TradePortfolioOpsView,
  TradeSettlementCustodyView,
} from './trade-execution-views';

type TradeSection =
  | 'overview'
  | 'discover'
  | 'markets'
  | 'watchlist'
  | 'pricing'
  | 'market-activity'
  | 'order-book'
  | 'subscribe'
  | 'rfq'
  | 'block-trades'
  | 'auctions'
  | 'orders'
  | 'executions'
  | 'confirmations'
  | 'settlement'
  | 'custody'
  | 'transfers'
  | 'redemptions'
  | 'positions'
  | 'portfolio'
  | 'corporate-actions'
  | 'analytics'
  | 'notifications'
  | 'operations'
  | 'settings'
  | 'reports';

const SUB_NAV: { id: TradeSection; label: string; path: string }[] = [
  { id: 'overview', label: 'Overview & Desk', path: '/trade' },
  { id: 'discover', label: 'Discover', path: '/trade/discover' },
  { id: 'order-book', label: 'Order Book', path: '/trade/order-book' },
  { id: 'subscribe', label: 'Subscribe & RFQ', path: '/trade/subscribe' },
  { id: 'orders', label: 'Orders', path: '/trade/orders' },
  { id: 'settlement', label: 'Settlement', path: '/trade/settlement' },
  { id: 'custody', label: 'Custody', path: '/trade/custody' },
  { id: 'positions', label: 'Positions', path: '/trade/positions' },
  { id: 'analytics', label: 'Analytics & Ops', path: '/trade/analytics' },
];

function resolveTradeRoute(subPath: string): { section: TradeSection; drrId?: string } {
  const clean = subPath.replace(/^\/trade\/?/, '').replace(/\/+$/, '');
  if (!clean || clean === 'execute' || clean === 'secondary') return { section: 'overview' };
  if (clean.startsWith('assets/')) {
    return { section: 'discover', drrId: decodeURIComponent(clean.replace('assets/', '')) };
  }
  const map: Record<string, TradeSection> = {
    discover: 'discover',
    markets: 'markets',
    watchlist: 'watchlist',
    pricing: 'pricing',
    'market-activity': 'market-activity',
    'order-book': 'order-book',
    subscribe: 'subscribe',
    rfq: 'rfq',
    'block-trades': 'block-trades',
    auctions: 'auctions',
    orders: 'orders',
    executions: 'executions',
    confirmations: 'confirmations',
    settlement: 'settlement',
    custody: 'custody',
    transfers: 'transfers',
    redemptions: 'redemptions',
    positions: 'positions',
    portfolio: 'portfolio',
    'corporate-actions': 'corporate-actions',
    analytics: 'analytics',
    notifications: 'notifications',
    operations: 'operations',
    settings: 'settings',
    reports: 'reports',
  };
  return { section: map[clean] ?? 'overview' };
}

export function TradingDeskShell({
  currentPath,
  instruments,
  initialSymbol,
  currentUser,
  wallets,
  trades,
  onExecuteTrade,
  onNavigate,
}: {
  currentPath: string;
  instruments: TokenInstrument[];
  initialSymbol?: string;
  currentUser: InstitutionalUser;
  wallets: WalletAccount[];
  trades: TokenTradeRecord[];
  onExecuteTrade: (trade: TokenTradeRecord, walletId: string) => void;
  onNavigate: (path: string) => void;
}) {
  const { section, drrId } = resolveTradeRoute(currentPath);

  const defaultInst = instruments.find(i => i.symbol === initialSymbol) ?? instruments[0];
  const [selectedSymbol, setSelectedSymbol] = useState(defaultInst.symbol);
  const [side, setSide] = useState<'Buy' | 'Sell'>('Buy');
  const [notionalInput, setNotionalInput] = useState('250000');
  const [pricePctInput, setPricePctInput] = useState(String(defaultInst.lastPricePct));
  const [walletId, setWalletId] = useState(() => {
    const match = wallets.find(w => w.currency === defaultInst.currency);
    return match?.id ?? wallets[0].id;
  });

  // Desk interactive states
  const [watchlist, setWatchlist] = useState<string[]>(['tDRR-74109', 'tDRR-88412']);
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [rfqs, setRfqs] = useState(INITIAL_RFQS);
  const [orders, setOrders] = useState<TradeOrderItem[]>(INITIAL_OPEN_ORDERS);
  const [confirmations, setConfirmations] = useState(INITIAL_CONFIRMATIONS);
  const [settlements, setSettlements] = useState(INITIAL_SETTLEMENTS);
  const [exceptions, setExceptions] = useState(INITIAL_TRADE_EXCEPTIONS);

  const instrument = useMemo(
    () => instruments.find(i => i.symbol === selectedSymbol) ?? instruments[0],
    [instruments, selectedSymbol],
  );
  const meta = TOKEN_META_MAP[instrument.symbol] ?? TOKEN_META_MAP['tDRR-74109'];

  const eligibleWallets = useMemo(
    () =>
      wallets.filter(w =>
        instrument.currency === 'USD'
          ? w.currency === 'USD' || w.currency === 'USDC'
          : w.currency === instrument.currency,
      ),
    [wallets, instrument.currency],
  );
  const activeWallet = eligibleWallets.find(w => w.id === walletId) ?? eligibleWallets[0] ?? wallets[0];

  const selectInstrument = (inst: TokenInstrument, nextSide?: 'Buy' | 'Sell') => {
    setSelectedSymbol(inst.symbol);
    setPricePctInput(String(inst.lastPricePct));
    if (nextSide) setSide(nextSide);
    const match = wallets.find(w => w.currency === inst.currency);
    if (match) setWalletId(match.id);
  };

  const notional = Math.max(0, Number(notionalInput.replace(/[^0-9.]/g, '')) || 0);
  const pricePct = Math.max(0, Math.min(120, Number(pricePctInput) || 0));
  const settlementAmount = Math.round((notional * pricePct) / 100);
  const maxBookSize = Math.max(...instrument.bids.map(b => b.size), ...instrument.asks.map(a => a.size), 1);
  const spreadPct =
    instrument.asks[0] && instrument.bids[0]
      ? (instrument.asks[0].pricePct - instrument.bids[0].pricePct).toFixed(2)
      : '0.25';
  const insufficientFunds = side === 'Buy' && activeWallet && settlementAmount > activeWallet.available;

  const submitOrder = () => {
    if (notional < 50_000) {
      toast.error('Minimum institutional trade size is 50,000 notional.');
      return;
    }
    if (pricePct <= 0) {
      toast.error('Enter a valid limit price (% of par).');
      return;
    }
    if (insufficientFunds) {
      toast.error(`Insufficient balance in ${activeWallet.label}. Top up in Wallet & Payments.`);
      return;
    }
    const trade: TokenTradeRecord = {
      id: `TRD-${5100 + Math.floor(Math.random() * 800)}`,
      symbol: instrument.symbol,
      drrId: instrument.drrId,
      side,
      notional,
      currency: instrument.currency,
      pricePct,
      settlementAmount,
      walletUsed: activeWallet.label,
      at: 'Just now',
      status: 'Settling (DvP)',
    };
    onExecuteTrade(trade, activeWallet.id);
    setOrders(prev => [
      {
        id: `ORD-${9100 + Math.floor(Math.random() * 800)}`,
        symbol: instrument.symbol,
        drrId: instrument.drrId,
        side,
        orderType: 'Limit',
        timeInForce: 'GTC',
        quantity: notional,
        filledQty: notional,
        limitPricePct: pricePct,
        avgExecPct: pricePct,
        currency: instrument.currency,
        createdBy: currentUser.name,
        approvalStatus: 'Approved',
        status: 'Filled',
        updatedAt: 'Just now',
      },
      ...prev,
    ]);
    toast.success(`${side} order executed — ${instrument.symbol}`, {
      description: `${formatMoneyExact(notional, instrument.currency)} @ ${pricePct.toFixed(2)}% via ${activeWallet.label}.`,
    });
  };

  const toggleWatch = (symbol: string) =>
    setWatchlist(prev => (prev.includes(symbol) ? prev.filter(s => s !== symbol) : [...prev, symbol]));

  const totalTokenisedUsd = instruments.reduce((s, i) => s + toUsdEq(i.parValue, i.currency), 0);
  const totalVol24hUsd = instruments.reduce((s, i) => s + toUsdEq(i.volume24h, i.currency), 0);
  const holdingsUsd = TOKEN_POSITIONS.reduce((s, p) => s + toUsdEq((p.heldQty * p.indicativePct) / 100, p.currency), 0);

  const selectedAsset = drrId ? instruments.find(i => i.drrId === drrId || i.symbol === drrId) : undefined;
  const isDiscoverSuite =
    section === 'discover' ||
    section === 'markets' ||
    section === 'watchlist' ||
    section === 'pricing' ||
    section === 'market-activity';
  const isMechSuite =
    section === 'subscribe' || section === 'rfq' || section === 'block-trades' || section === 'auctions';
  const isOrdersSuite = section === 'orders' || section === 'executions' || section === 'confirmations';
  const isSettlementSuite =
    section === 'settlement' || section === 'custody' || section === 'transfers' || section === 'redemptions';

  return (
    <PageShell className="space-y-6">
      {/* Contextual Horizontal Sub-Navigation (NO left sidebar) */}
      <GlassTabBar
        layoutId="boldfi-trade-subnav"
        items={SUB_NAV.map(nav => {
          const openOrders = orders.filter(o => o.status !== 'Cancelled' && o.status !== 'Filled').length;
          return {
            id: nav.id,
            label: nav.label,
            active:
              !drrId &&
              (section === nav.id ||
                (nav.id === 'discover' && isDiscoverSuite) ||
                (nav.id === 'subscribe' && isMechSuite) ||
                (nav.id === 'orders' && isOrdersSuite) ||
                (nav.id === 'custody' && (section === 'transfers' || section === 'redemptions')) ||
                (nav.id === 'positions' && (section === 'portfolio' || section === 'corporate-actions')) ||
                (nav.id === 'analytics' &&
                  (section === 'operations' || section === 'notifications' || section === 'settings' || section === 'reports'))),
            badge: nav.id === 'orders' && openOrders > 0 ? openOrders : undefined,
            onClick: () => onNavigate(nav.path),
          };
        })}
      />

      {selectedAsset ? (
        <TradeAssetDetail
          instrument={selectedAsset}
          watchlisted={watchlist.includes(selectedAsset.symbol)}
          onToggleWatch={toggleWatch}
          onTradeNow={(sym, nextSide) => {
            const found = instruments.find(i => i.symbol === sym);
            if (found) selectInstrument(found, nextSide);
            onNavigate('/trade');
          }}
          onBack={() => onNavigate('/trade/discover')}
        />
      ) : section === 'overview' || section === 'order-book' ? (
        <div className="space-y-6">
          <TdtSubPageHeader
            icon={Repeat2}
            eyebrow="Tokenised DRR Exchange · Live Desk"
            title="Tokenised DRR Trading Desk"
            description="Trade verified beneficial interests in Digital Receivable Records with separate Cash, Token, and LRMS settlement reconciliation."
            actions={
              <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full bg-white/80 text-xs font-semibold" onClick={() => onNavigate('/wallet')}>
                <Wallet className="size-3.5 text-primary" /> Manage Wallets
              </Button>
            }
          >
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Tokenised Value (USD Eq.)', value: formatMoney(totalTokenisedUsd, 'USD') },
                { label: '24h Indicative Volume', value: formatMoney(totalVol24hUsd, 'USD') },
                { label: 'My Holdings (USD Eq.)', value: formatMoney(holdingsUsd, 'USD') },
                { label: 'Active Instruments', value: String(instruments.length) },
              ].map(k => (
                <div key={k.label} className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
                  <p className="text-[10.5px] font-medium text-muted-foreground">{k.label}</p>
                  <p className="mt-0.5 text-xl font-semibold tabular-nums">{k.value}</p>
                </div>
              ))}
            </div>
          </TdtSubPageHeader>

          {/* Instrument Strip */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {instruments.map(inst => {
              const active = inst.symbol === instrument.symbol;
              const positive = inst.change24h.startsWith('+');
              return (
                <button
                  key={inst.symbol}
                  type="button"
                  onClick={() => selectInstrument(inst)}
                  className={cn(
                    'glass-card rounded-2xl border p-4 text-left transition-all',
                    active ? 'border-primary ring-2 ring-primary/15' : 'border-white/85 hover:border-primary/40 dark:border-white/[0.11]',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-primary">{inst.symbol}</span>
                    <span className={cn('text-[11px] font-semibold tabular-nums', positive ? 'text-emerald-600' : 'text-rose-600')}>
                      {inst.change24h}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs font-semibold">{inst.name}</p>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-lg font-semibold tabular-nums">{inst.lastPricePct.toFixed(2)}%</span>
                    <span className="text-[11px] font-semibold text-primary tabular-nums">{inst.ytmPct.toFixed(1)}% YTM</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Core Order Book + Live Execution Ticket */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Order Book & Price Curve */}
            <div className="space-y-5 lg:col-span-7">
              <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] font-bold text-primary">{instrument.symbol} / {instrument.currency} · {instrument.drrId}</p>
                    <h2 className="text-base font-semibold">Live Order Book · Spread {spreadPct}%</h2>
                  </div>
                  <Button size="xs" variant="outline" className="gap-1 rounded-full" onClick={() => onNavigate(`/trade/assets/${instrument.drrId}`)}>
                    DRR Detail <ArrowRight className="size-3" />
                  </Button>
                </div>

                {meta.marketStatus === 'RFQ Only' ? (
                  <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-4 text-xs text-amber-800 dark:text-amber-200">
                    This instrument trades via <strong>RFQ / Negotiated</strong> only — no continuous public order book is displayed.
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 text-xs">
                      <p className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">Bids (Buy)</p>
                      {instrument.bids.map(b => (
                        <div key={b.pricePct} className="relative flex justify-between overflow-hidden rounded-lg px-2.5 py-1.5 font-mono">
                          <span className="absolute inset-y-0 left-0 bg-emerald-500/12" style={{ width: `${(b.size / maxBookSize) * 100}%` }} />
                          <span className="relative font-semibold text-emerald-700">{b.pricePct.toFixed(2)}%</span>
                          <span className="relative tabular-nums">{formatMoney(b.size, instrument.currency)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1.5 text-xs">
                      <p className="text-[10.5px] font-bold uppercase tracking-wider text-rose-600">Asks (Sell)</p>
                      {instrument.asks.map(a => (
                        <div key={a.pricePct} className="relative flex justify-between overflow-hidden rounded-lg px-2.5 py-1.5 font-mono">
                          <span className="absolute inset-y-0 right-0 bg-rose-500/12" style={{ width: `${(a.size / maxBookSize) * 100}%` }} />
                          <span className="relative font-semibold text-rose-600">{a.pricePct.toFixed(2)}%</span>
                          <span className="relative tabular-nums">{formatMoney(a.size, instrument.currency)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>

              <Card className="glass-card rounded-2xl border border-white/85 p-5 dark:border-white/[0.11]">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Recent Price History (% Par)</h3>
                  <StatusBadge label={`Ind. Mark ${meta.indicativeValuePct}%`} tone="info" />
                </div>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={meta.priceHistory} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={v => `${v ?? 0}% par`} />
                      <Area type="monotone" dataKey="pricePct" name="Executed Price" stroke="#0052ff" fill="#0052ff" fillOpacity={0.14} strokeWidth={2.2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>

            {/* Buy / Sell Execution Ticket */}
            <Card className="glass-panel flex flex-col gap-4 rounded-[22px] border border-white/85 p-5 lg:col-span-5 dark:border-white/[0.12]">
              <div className="flex rounded-full border border-border/70 bg-muted/45 p-1 text-xs font-semibold">
                <button type="button" onClick={() => setSide('Buy')} className={cn('flex-1 rounded-full py-1.5 transition-colors', side === 'Buy' ? 'bg-emerald-600 text-white shadow-xs' : 'text-muted-foreground')}>
                  Buy {instrument.symbol}
                </button>
                <button type="button" onClick={() => setSide('Sell')} className={cn('flex-1 rounded-full py-1.5 transition-colors', side === 'Sell' ? 'bg-rose-600 text-white shadow-xs' : 'text-muted-foreground')}>
                  Sell {instrument.symbol}
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="space-y-1.5">
                  <Label className="text-xs">Notional ({instrument.currency})</Label>
                  <Input value={notionalInput} onChange={e => setNotionalInput(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Limit Price (% of Par)</Label>
                  <Input value={pricePctInput} onChange={e => setPricePctInput(e.target.value)} className="h-9 font-mono text-xs tabular-nums" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Settlement Wallet</Label>
                  <Select value={activeWallet?.id ?? ''} onValueChange={setWalletId}>
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {eligibleWallets.map(w => (
                        <SelectItem key={w.id} value={w.id}>
                          {w.label} ({formatMoneyExact(w.available, w.currency)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5 rounded-xl border border-border/60 bg-muted/35 p-3.5">
                  <div className="flex justify-between"><span className="text-muted-foreground">Settlement Amount</span><span className="font-semibold tabular-nums">{formatMoneyExact(settlementAmount, instrument.currency)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Model</span><span className="font-medium">{meta.settlementModel}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">LRMS Rights</span><span className="font-medium text-primary">{meta.lrmsStatus}</span></div>
                </div>
                {insufficientFunds && (
                  <p className="text-[11px] font-medium text-rose-600">Insufficient balance in selected wallet.</p>
                )}
              </div>

              <Button
                size="lg"
                className={cn('mt-auto h-10 w-full rounded-full text-xs font-semibold', side === 'Buy' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700')}
                onClick={submitOrder}
              >
                {side === 'Buy' ? 'Submit Buy Order' : 'Submit Sell Order'}
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-[10.5px] text-muted-foreground">
                <ShieldCheck className="size-3.5 text-primary" /> Whitelisted KYB · {meta.standard}
              </p>
            </Card>
          </div>

          {/* Recent Executions Table */}
          <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
            <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
              <h3 className="text-sm font-semibold">Recent Executions</h3>
              <Button size="xs" variant="ghost" className="text-primary" onClick={() => onNavigate('/trade/orders')}>All Orders</Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Trade Ref</TableHead>
                  <TableHead>Instrument</TableHead>
                  <TableHead>Side</TableHead>
                  <TableHead className="text-right">Notional</TableHead>
                  <TableHead className="text-right">Price %</TableHead>
                  <TableHead>Wallet</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trades.slice(0, 5).map(t => (
                  <TableRow key={t.id}>
                    <TableCell className="font-mono text-xs text-primary">{t.id}</TableCell>
                    <TableCell className="font-mono text-xs font-semibold">{t.symbol}</TableCell>
                    <TableCell><StatusBadge label={t.side} tone={t.side === 'Buy' ? 'success' : 'warning'} /></TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">{formatMoneyExact(t.notional, t.currency)}</TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">{t.pricePct.toFixed(2)}%</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{t.walletUsed}</TableCell>
                    <TableCell><StatusBadge label={t.status} tone={t.status === 'Settled' ? 'success' : 'info'} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      ) : isDiscoverSuite ? (
        <TradeDiscoverSuiteView
          initialTab={section as 'discover' | 'markets' | 'watchlist' | 'pricing' | 'market-activity'}
          instruments={instruments}
          trades={trades}
          watchlist={watchlist}
          alerts={alerts}
          onToggleWatch={toggleWatch}
          onToggleAlert={id => setAlerts(prev => prev.map(a => (a.id === id ? { ...a, active: !a.active } : a)))}
          onOpenAsset={id => onNavigate(`/trade/assets/${id}`)}
          onQuickTrade={sym => {
            const found = instruments.find(i => i.symbol === sym);
            if (found) selectInstrument(found, 'Buy');
            onNavigate('/trade');
          }}
        />
      ) : isMechSuite ? (
        <TradeMechanismsView
          initialTab={section as 'subscribe' | 'rfq' | 'block-trades' | 'auctions'}
          offerings={PRIMARY_OFFERINGS}
          rfqs={rfqs}
          blocks={BLOCK_PORTFOLIO_TRADES}
          auctions={TOKEN_AUCTIONS}
          onAcceptRfq={id => {
            setRfqs(prev => prev.map(r => (r.id === id ? { ...r, status: 'Accepted' } : r)));
            toast.success(`Firm quote accepted on ${id} — trade confirmation generated.`);
          }}
        />
      ) : isOrdersSuite ? (
        <TradeOrdersConfirmView
          initialTab={section as 'orders' | 'executions' | 'confirmations'}
          orders={orders}
          confirmations={confirmations}
          onCancelOrder={id => {
            setOrders(prev => prev.map(o => (o.id === id ? { ...o, status: 'Cancelled' } : o)));
            toast.info(`Order ${id} cancelled.`);
          }}
          onAckConfirm={id => {
            setConfirmations(prev => prev.map(c => (c.id === id ? { ...c, status: 'Acknowledged' } : c)));
            toast.success(`Confirmation ${id} acknowledged.`);
          }}
        />
      ) : isSettlementSuite ? (
        <TradeSettlementCustodyView
          initialTab={section as 'settlement' | 'custody' | 'transfers' | 'redemptions'}
          settlements={settlements}
          wallets={INITIAL_CUSTODY_WALLETS}
          transfers={TOKEN_TRANSFERS}
          redemptions={REDEMPTION_RECORDS}
          onCompleteSettlement={id => {
            setSettlements(prev =>
              prev.map(s =>
                s.id === id ? { ...s, tokenLeg: 'Confirmed', legalLeg: 'LRMS Updated', status: 'Settled' } : s,
              ),
            );
            toast.success(`Settlement ${id} completed across all 3 legs.`);
          }}
        />
      ) : (
        <TradePortfolioOpsView
          initialTab={section as 'positions' | 'portfolio' | 'corporate-actions' | 'analytics' | 'notifications' | 'operations' | 'settings' | 'reports'}
          positions={TOKEN_POSITIONS}
          actions={CORPORATE_ACTIONS}
          exceptions={exceptions}
          onResolveException={id => {
            setExceptions(prev => prev.map(e => (e.id === id ? { ...e, status: 'Resolved' } : e)));
            toast.success(`Exception ${id} resolved.`);
          }}
          onOpenAsset={id => onNavigate(`/trade/assets/${id}`)}
        />
      )}
    </PageShell>
  );
}
