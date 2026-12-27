import { lazy, Suspense, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { MarketplaceErrorBoundary, MOTION_EASE } from '@/features/marketplace/motion';
import {
  CURRENT_USER,
  INITIAL_NOTIFICATIONS,
  INITIAL_OFFERS,
  INITIAL_PAYMENTS,
  INITIAL_TOKEN_TRADES,
  INITIAL_TRANSACTIONS,
  INITIAL_WALLETS,
  INSTITUTIONS,
  OPPORTUNITIES,
  TOKEN_INSTRUMENTS,
} from '@/features/marketplace/data';
import { AiAssistantDrawer } from '@/features/marketplace/ai-assistant';
import { LoginModal } from '@/features/marketplace/login-modal';
import { MarketplaceHome } from '@/features/marketplace/marketplace-home';
import { TopNav } from '@/features/marketplace/top-nav';

const AboutContactPage = lazy(() =>
  import('@/features/marketplace/about-contact').then(m => ({ default: m.AboutContactPage })),
);
const AssetDetailPage = lazy(() =>
  import('@/features/marketplace/asset-detail').then(m => ({ default: m.AssetDetailPage })),
);
const MarketDirectoryPage = lazy(() =>
  import('@/features/marketplace/market-directory').then(m => ({ default: m.MarketDirectoryPage })),
);
const MyBoldFiPage = lazy(() =>
  import('@/features/marketplace/my-boldfi').then(m => ({ default: m.MyBoldFiPage })),
);
const TransactionDetailPage = lazy(() =>
  import('@/features/marketplace/my-boldfi').then(m => ({ default: m.TransactionDetailPage })),
);
const OtcDeskShell = lazy(() =>
  import('@/features/marketplace/otc/otc-desk-shell').then(m => ({ default: m.OtcDeskShell })),
);
const LiquidationMarketplaceShell = lazy(() =>
  import('@/features/marketplace/liquidation/liquidation-marketplace').then(m => ({ default: m.LiquidationMarketplaceShell })),
);
const PrimaryMarketplaceShell = lazy(() =>
  import('@/features/marketplace/primary/primary-marketplace').then(m => ({ default: m.PrimaryMarketplaceShell })),
);
const RecoveryMarketplaceShell = lazy(() =>
  import('@/features/marketplace/recovery/recovery-marketplace').then(m => ({ default: m.RecoveryMarketplaceShell })),
);
const SecondaryMarketplaceShell = lazy(() =>
  import('@/features/marketplace/secondary/secondary-marketplace').then(m => ({ default: m.SecondaryMarketplaceShell })),
);
const GlobalSearchPage = lazy(() =>
  import('@/features/marketplace/search-institutions').then(m => ({ default: m.GlobalSearchPage })),
);
const InstitutionsPage = lazy(() =>
  import('@/features/marketplace/search-institutions').then(m => ({ default: m.InstitutionsPage })),
);
const SupportCenterPage = lazy(() =>
  import('@/features/marketplace/support-center').then(m => ({ default: m.SupportCenterPage })),
);
const TradingDeskShell = lazy(() =>
  import('@/features/marketplace/trade/trading-desk-shell').then(m => ({ default: m.TradingDeskShell })),
);
const WalletShell = lazy(() =>
  import('@/features/marketplace/wallet/wallet-shell').then(m => ({ default: m.WalletShell })),
);

function RouteLoadingFallback() {
  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-10">
      <div className="h-12 w-full animate-pulse rounded-full border border-white/60 bg-white/55 backdrop-blur-xl dark:bg-white/[0.06]" />
      <div className="h-64 w-full animate-pulse rounded-[28px] border border-white/60 bg-white/55 backdrop-blur-xl dark:bg-white/[0.06]" />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className="h-56 animate-pulse rounded-2xl border border-white/60 bg-white/55 backdrop-blur-xl dark:bg-white/[0.06]" />
        ))}
      </div>
    </div>
  );
}
import type {
  MarketType,
  OfferRecord,
  Opportunity,
  PaymentTx,
  TokenTradeRecord,
  WalletAccount,
} from '@/features/marketplace/types';
import {
  CompareBar,
  CompareDrawer,
  GlobalSearchModal,
  NotificationDrawer,
  OfferModal,
} from '@/features/marketplace/ui-kit';

function readRoute(): string {
  const hash = window.location.hash.slice(1);
  if (hash) return hash.startsWith('/') ? hash : `/${hash}`;
  return window.location.pathname || '/marketplace';
}

function splitRoute(raw: string): { path: string; params: URLSearchParams } {
  const [p, q] = raw.split('?');
  return {
    path: (p || '/marketplace').replace(/\/+$/, '') || '/marketplace',
    params: new URLSearchParams(q || ''),
  };
}

export function App() {
  const [routeRaw, setRouteRaw] = useState(readRoute);
  const [opportunities] = useState<Opportunity[]>(OPPORTUNITIES);
  const [savedIds, setSavedIds] = useState<string[]>(['PRI-2026-014', 'SEC-2026-102']);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [actionOpportunity, setActionOpportunity] = useState<Opportunity | null>(null);
  const [offers, setOffers] = useState<OfferRecord[]>(INITIAL_OFFERS);
  const [tokenTrades, setTokenTrades] = useState<TokenTradeRecord[]>(INITIAL_TOKEN_TRADES);
  const [wallets, setWallets] = useState<WalletAccount[]>(INITIAL_WALLETS);
  const [payments, setPayments] = useState<PaymentTx[]>(INITIAL_PAYMENTS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    const sync = () => setRouteRaw(readRoute());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (
        e.key === '/' &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navigate = (next: string) => {
    const target = next.startsWith('/') ? next : `/${next}`;
    window.history.pushState(null, '', target === '/' ? '/' : `#${target}`);
    setRouteRaw(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const { path, params } = splitRoute(routeRaw);

  const toggleSave = (id: string) => {
    setSavedIds(prev => {
      const exists = prev.includes(id);
      toast.success(exists ? 'Removed from watchlist' : 'Saved to My BoldFi watchlist');
      return exists ? prev.filter(x => x !== id) : [...prev, id];
    });
  };

  const toggleCompare = (id: string) => {
    setCompareIds(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= 4) {
        toast.info('Compare up to 4 opportunities at a time');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleOpenOpportunity = (item: Opportunity) =>
    navigate(
      item.market === 'primary'
        ? `/marketplace/primary/opportunities/${item.drrId}`
        : item.market === 'secondary'
          ? `/marketplace/secondary/positions/${item.drrId}`
          : item.market === 'liquidation'
            ? `/marketplace/liquidation/assets/${item.drrId}`
            : item.market === 'recovery'
              ? `/marketplace/recovery/mandates`
              : `/assets/${item.drrId}`,
    );

  const handleOfferSubmit = (offer: OfferRecord) => {
    setOffers(prev => [offer, ...prev]);
    setNotifications(prev => [
      {
        id: `NTF-${Date.now()}`,
        title: `${offer.offerType} submitted (${offer.drrId})`,
        category: 'EOI & Offer',
        summary: 'Awaiting institutional approval inside My BoldFi.',
        at: 'Just now',
        read: false,
        targetPath: '/my-boldfi?tab=offers',
      },
      ...prev,
    ]);
    toast.success(`${offer.offerType} submitted`, {
      description: 'Track approval and counterparty responses under My BoldFi → EOIs, Bids & Offers.',
    });
  };

  const handleExecuteTrade = (trade: TokenTradeRecord, walletId: string) => {
    setTokenTrades(prev => [trade, ...prev]);
    setWallets(prev =>
      prev.map(w => {
        if (w.id !== walletId) return w;
        if (trade.side === 'Buy') {
          return {
            ...w,
            available: Math.max(0, w.available - trade.settlementAmount),
            escrowHold: w.escrowHold + trade.settlementAmount,
          };
        }
        return {
          ...w,
          available: w.available + trade.settlementAmount,
        };
      }),
    );
    setPayments(prev => [
      {
        id: `PAY-${9420 + Math.floor(Math.random() * 500)}`,
        type: 'DvP Settlement',
        counterparty: 'BoldFi Institutional Exchange',
        reference: `${trade.id} · ${trade.symbol}`,
        currency: (wallets.find(w => w.id === walletId)?.currency ?? 'USD'),
        amount: trade.settlementAmount,
        direction: trade.side === 'Buy' ? 'out' : 'in',
        at: 'Just now',
        status: trade.side === 'Buy' ? 'Escrow Held' : 'Processing',
      },
      ...prev,
    ]);
    setNotifications(prev => [
      {
        id: `NTF-${Date.now()}`,
        title: `${trade.side} ${trade.symbol} executed (${trade.id})`,
        category: 'Token Trade',
        summary: `DvP settlement queued via ${trade.walletUsed}.`,
        at: 'Just now',
        read: false,
        targetPath: '/wallet',
      },
      ...prev,
    ]);
  };

  const handleAdjustWallets = (nextWallets: WalletAccount[], tx: PaymentTx) => {
    setWallets(nextWallets);
    setPayments(prev => [tx, ...prev]);
    setNotifications(prev => [
      {
        id: `NTF-${Date.now()}`,
        title: `${tx.type} recorded (${tx.id})`,
        category: 'Wallet',
        summary: `${tx.counterparty} · Ref ${tx.reference}`,
        at: 'Just now',
        read: false,
        targetPath: '/wallet',
      },
      ...prev,
    ]);
  };

  const handleAuthorizeTxn = (id: string) => {
    setTransactions(prev =>
      prev.map(t => {
        if (t.id !== id) return t;
        const signed = Math.min(t.tsasRequired, t.tsasSigned + 1);
        const ready = signed >= t.tsasRequired;
        return {
          ...t,
          tsasSigned: signed,
          stageIndex: ready ? 5 : t.stageIndex,
          status: ready ? 'Settlement Processing' : 'Authorization Pending',
          lastUpdated: 'Just now',
        };
      }),
    );
    toast.success(`TSAS authorization recorded for ${id}`);
  };

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const compareItems = opportunities.filter(o => compareIds.includes(o.id));
  const unreadCount = notifications.filter(n => !n.read).length;

  const renderPage = () => {
    if (path === '/' || path === '/marketplace') {
      return (
        <MarketplaceHome
          opportunities={opportunities}
          institutions={INSTITUTIONS}
          tokenInstruments={TOKEN_INSTRUMENTS}
          currentUser={CURRENT_USER}
          savedIds={savedIds}
          compareIds={compareIds}
          onToggleSave={toggleSave}
          onToggleCompare={toggleCompare}
          onOpenOpportunity={handleOpenOpportunity}
          onAction={setActionOpportunity}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/marketplace/primary' || path.startsWith('/marketplace/primary/')) {
      return (
        <PrimaryMarketplaceShell
          currentPath={path}
          currentUser={CURRENT_USER}
          opportunities={opportunities}
          savedIds={savedIds}
          compareIds={compareIds}
          onToggleSave={toggleSave}
          onToggleCompare={toggleCompare}
          onAction={setActionOpportunity}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/marketplace/secondary' || path.startsWith('/marketplace/secondary/')) {
      return (
        <SecondaryMarketplaceShell
          currentPath={path}
          currentUser={CURRENT_USER}
          opportunities={opportunities}
          savedIds={savedIds}
          compareIds={compareIds}
          onToggleSave={toggleSave}
          onToggleCompare={toggleCompare}
          onAction={setActionOpportunity}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/marketplace/liquidation' || path.startsWith('/marketplace/liquidation/')) {
      return (
        <LiquidationMarketplaceShell
          currentPath={path}
          currentUser={CURRENT_USER}
          opportunities={opportunities}
          savedIds={savedIds}
          compareIds={compareIds}
          onToggleSave={toggleSave}
          onToggleCompare={toggleCompare}
          onAction={setActionOpportunity}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/marketplace/recovery' || path.startsWith('/marketplace/recovery/')) {
      return (
        <RecoveryMarketplaceShell
          currentPath={path}
          currentUser={CURRENT_USER}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/trade' || path.startsWith('/trade/')) {
      return (
        <TradingDeskShell
          currentPath={path}
          instruments={TOKEN_INSTRUMENTS}
          initialSymbol={params.get('symbol') ?? undefined}
          currentUser={CURRENT_USER}
          wallets={wallets}
          trades={tokenTrades}
          onExecuteTrade={handleExecuteTrade}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/otc' || path.startsWith('/otc/')) {
      return (
        <OtcDeskShell
          currentPath={path}
          currentUser={CURRENT_USER}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/support') {
      return (
        <SupportCenterPage
          currentUser={CURRENT_USER}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/about') {
      return (
        <AboutContactPage
          currentUser={CURRENT_USER}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/wallet' || path.startsWith('/wallet/')) {
      return (
        <WalletShell
          currentPath={path}
          currentUser={CURRENT_USER}
          wallets={wallets}
          payments={payments}
          onAdjustWallets={handleAdjustWallets}
          onNavigate={navigate}
        />
      );
    }

    if (path.startsWith('/assets/')) {
      const drrId = decodeURIComponent(path.replace('/assets/', ''));
      const found = opportunities.find(o => o.drrId === drrId) ?? opportunities[0];
      return (
        <AssetDetailPage
          opportunity={found}
          currentUser={CURRENT_USER}
          saved={savedIds.includes(found.id)}
          compared={compareIds.includes(found.id)}
          onToggleSave={toggleSave}
          onToggleCompare={toggleCompare}
          onAction={setActionOpportunity}
          onNavigate={navigate}
          onBack={() => navigate(`/marketplace/${found.market}`)}
        />
      );
    }

    if (path === '/search') {
      return (
        <GlobalSearchPage
          initialQuery={params.get('q') ?? ''}
          opportunities={opportunities}
          institutions={INSTITUTIONS}
          transactions={transactions}
          savedIds={savedIds}
          compareIds={compareIds}
          onToggleSave={toggleSave}
          onToggleCompare={toggleCompare}
          onOpenOpportunity={handleOpenOpportunity}
          onAction={setActionOpportunity}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/institutions' || path.startsWith('/institutions/')) {
      const id = path.startsWith('/institutions/') ? path.replace('/institutions/', '') : undefined;
      return <InstitutionsPage institutions={INSTITUTIONS} selectedId={id} onNavigate={navigate} />;
    }

    if (path.startsWith('/transactions/')) {
      const txId = path.replace('/transactions/', '');
      const found = transactions.find(t => t.id === txId) ?? transactions[0];
      return (
        <TransactionDetailPage
          txn={found}
          onAuthorize={handleAuthorizeTxn}
          onBack={() => navigate('/my-boldfi?tab=transactions')}
        />
      );
    }

    if (path === '/my-boldfi') {
      return (
        <MyBoldFiPage
          key={params.get('tab') ?? 'overview'}
          initialTab={params.get('tab') ?? 'overview'}
          currentUser={CURRENT_USER}
          opportunities={opportunities}
          savedIds={savedIds}
          compareIds={compareIds}
          offers={offers}
          trades={tokenTrades}
          wallets={wallets}
          transactions={transactions}
          onUpdateOffer={updated => setOffers(prev => prev.map(o => (o.id === updated.id ? updated : o)))}
          onAuthorizeTxn={handleAuthorizeTxn}
          onToggleSave={toggleSave}
          onToggleCompare={toggleCompare}
          onOpenOpportunity={handleOpenOpportunity}
          onAction={setActionOpportunity}
          onNavigate={navigate}
        />
      );
    }

    return (
      <MarketplaceHome
        opportunities={opportunities}
        institutions={INSTITUTIONS}
        tokenInstruments={TOKEN_INSTRUMENTS}
        currentUser={CURRENT_USER}
        savedIds={savedIds}
        compareIds={compareIds}
        onToggleSave={toggleSave}
        onToggleCompare={toggleCompare}
        onOpenOpportunity={handleOpenOpportunity}
        onAction={setActionOpportunity}
        onNavigate={navigate}
      />
    );
  };

  const routeGroupKey = path.startsWith('/marketplace/primary')
    ? 'primary'
    : path.startsWith('/marketplace/secondary')
      ? 'secondary'
      : path.startsWith('/marketplace/liquidation')
        ? 'liquidation'
        : path.startsWith('/marketplace/recovery')
          ? 'recovery'
          : path.startsWith('/trade')
            ? 'trade'
            : path.startsWith('/otc')
              ? 'otc'
              : path.startsWith('/wallet')
                ? 'wallet'
                : path;

  return (
    <MotionConfig reducedMotion="user">
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-[linear-gradient(135deg,#f4f8ff_0%,#e8f2ff_38%,#f1efff_72%,#eaf9f6_100%)] text-foreground dark:bg-[linear-gradient(135deg,#060b16_0%,#09152b_46%,#11122a_78%,#071b24_100%)]">
      {/* Ambient liquid-glass orbs matching BoldFi design system */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="glass-orb-a absolute -left-48 -top-64 size-[760px] rounded-full bg-[#3b82f6]/[0.14] blur-[140px]" />
        <div className="glass-orb-b absolute right-[-220px] top-[8%] size-[640px] rounded-full bg-[#8b5cf6]/[0.11] blur-[140px]" />
        <div className="glass-orb-a absolute -bottom-56 left-[28%] size-[620px] rounded-full bg-[#06b6d4]/[0.10] blur-[140px]" />
        <div className="absolute inset-0 opacity-[0.035] [background-image:radial-gradient(#265187_0.75px,transparent_0.75px)] [background-size:20px_20px]" />
      </div>

      <TopNav
        currentPath={path}
        currentUser={CURRENT_USER}
        savedCount={savedIds.length}
        unreadCount={unreadCount}
        isAuthenticated={isAuthenticated}
        onNavigate={navigate}
        onOpenAssistant={() => setAiOpen(true)}
        onOpenNotifications={() => setNotifOpen(true)}
        onOpenLogin={() => setLoginOpen(true)}
        onSignOut={() => {
          setIsAuthenticated(false);
          setLoginOpen(true);
          toast.info('Signed out of institutional session.');
        }}
      />

      <main className="flex-1">
        <MarketplaceErrorBoundary resetKey={path} onGoHome={() => navigate('/marketplace')}>
          <Suspense fallback={<RouteLoadingFallback />}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={routeGroupKey}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: MOTION_EASE }}
              >
                {renderPage()}
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </MarketplaceErrorBoundary>
      </main>

      <footer className="mt-10 px-3 pb-4 sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/80 bg-white/62 px-6 py-5 text-xs text-muted-foreground shadow-[0_14px_38px_-24px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,0.92)] backdrop-blur-2xl dark:border-white/[0.10] dark:bg-[#0d1728]/70">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-foreground">BoldFi™</span>
            <span>· Unified Institutional Receivables &amp; Tokenised DRR Exchange</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => navigate('/marketplace/primary')} className="hover:text-primary">Primary</button>
            <button type="button" onClick={() => navigate('/marketplace/secondary')} className="hover:text-primary">Secondary</button>
            <button type="button" onClick={() => navigate('/marketplace/liquidation')} className="hover:text-primary">Liquidation</button>
            <button type="button" onClick={() => navigate('/marketplace/recovery')} className="hover:text-primary">Recovery</button>
            <button type="button" onClick={() => navigate('/trade')} className="hover:text-primary">Trading Desk</button>
            <button type="button" onClick={() => navigate('/otc')} className="hover:text-primary">Factoring &amp; OTC</button>
            <button type="button" onClick={() => navigate('/wallet')} className="hover:text-primary">Wallet</button>
            <button type="button" onClick={() => navigate('/institutions')} className="hover:text-primary">Institutions</button>
            <button type="button" onClick={() => navigate('/support')} className="hover:text-primary">Help &amp; Support</button>
            <button type="button" onClick={() => navigate('/about')} className="hover:text-primary">About &amp; Contact</button>
          </div>
        </div>
      </footer>

      <CompareBar
        items={compareItems}
        onRemove={id => setCompareIds(prev => prev.filter(x => x !== id))}
        onClear={() => setCompareIds([])}
        onOpenCompare={() => setCompareOpen(true)}
      />

      <CompareDrawer
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        items={compareItems}
        onOpenOpportunity={handleOpenOpportunity}
      />

      <OfferModal
        opportunity={actionOpportunity}
        currentUser={CURRENT_USER}
        onClose={() => setActionOpportunity(null)}
        onSubmit={handleOfferSubmit}
      />

      <NotificationDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        items={notifications}
        onMarkAllRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
        onSelect={n => {
          setNotifications(prev => prev.map(x => (x.id === n.id ? { ...x, read: true } : x)));
          navigate(n.targetPath);
        }}
      />

      <AiAssistantDrawer
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        currentUser={CURRENT_USER}
        opportunities={opportunities}
        tokenInstruments={TOKEN_INSTRUMENTS}
        wallets={wallets}
        onNavigate={navigate}
      />

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        opportunities={opportunities}
        onNavigate={navigate}
      />

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onAuthenticated={() => setIsAuthenticated(true)}
      />

      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            aria-label="Scroll back to top"
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            transition={{ duration: 0.18, ease: MOTION_EASE }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed right-5 bottom-5 z-40 grid size-10 place-items-center rounded-full border border-white/80 bg-white/85 text-foreground shadow-lg backdrop-blur-xl transition-colors hover:border-primary/40 hover:bg-primary hover:text-white dark:border-white/[0.15] dark:bg-[#0d1728]/85"
          >
            <ArrowUp className="size-4" />
          </motion.button>
        )}
      </AnimatePresence>

      <Toaster position="bottom-center" richColors closeButton />
    </div>
    </MotionConfig>
  );
}

export default App;
