import { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Headphones,
  KeyRound,
  MessageSquarePlus,
  Repeat2,
  Search,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { InstitutionalUser } from './types';
import { PageShell, StatusBadge } from './ui-kit';

interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  priority: 'Standard' | 'High' | 'Urgent';
  sla: string;
  status: 'Open' | 'In Review' | 'Resolved';
  updated: string;
}

const HELP_TOPICS = [
  { id: 'trading', icon: Repeat2, title: 'Tokenised DRR Trading', text: 'Order book mechanics, limit pricing, DvP escrow holds & par yields.' },
  { id: 'wallet', icon: Wallet, title: 'Wallets & Settlement Rails', text: 'Fedwire/SWIFT, SEPA Instant, USDC custody deposits & FX conversion.' },
  { id: 'otc', icon: BookOpen, title: 'Factoring & OTC RFQs', text: 'Bilateral block pricing, non-recourse terms, forfaiting & maker-checker.' },
  { id: 'tsas', icon: KeyRound, title: 'TSAS Dual-Signatory Auth', text: 'Multi-party approvals, threshold policies & settlement release.' },
  { id: 'kyb', icon: ShieldCheck, title: 'KYB & Whitelist Eligibility', text: 'Jurisdiction permissions, SPV investor whitelisting & AML renewals.' },
  { id: 'api', icon: CircleHelp, title: 'API & Institutional Feeds', text: 'FIX/REST order routing, webhooks & DRR reconciliation exports.' },
];

const FAQS = [
  {
    cat: 'Trading',
    q: 'How does settlement work when I buy a tokenised DRR (tDRR)?',
    a: 'When your order executes on the Trading Desk, the clean consideration is ring-fenced inside your selected segregated wallet (USD Escrow, EUR Settlement, or USDC Treasury Rail). Once the independent SPV trustee registers the beneficial interest transfer, funds settle Delivery-versus-Payment (DvP).',
  },
  {
    cat: 'Marketplace',
    q: 'Why can’t I list receivables directly inside the Marketplace?',
    a: 'Originators, trustees, and recovery managers originate and verify receivables exclusively inside their dedicated BoldFi portals. This ensures every opportunity visible on the Marketplace has completed KYB, evidence verification, and duplicate-financing checks before institutional discovery.',
  },
  {
    cat: 'OTC Desk',
    q: 'What is the minimum notional for a bilateral OTC or Factoring RFQ?',
    a: 'Standard OTC RFQs start at 100,000 notional across USD, EUR, or GBP, with indicative block liquidity boards typically sized between 250,000 and 10,000,000. Bilateral quotes remain strictly confidential between your institution and the responding desk.',
  },
  {
    cat: 'Security',
    q: 'When is dual-signatory TSAS approval required?',
    a: 'Any funding instruction, accepted OTC block quote, or withdrawal exceeding $500,000 (USD equivalent) requires dual-signatory TSAS authorization under your institution’s default treasury policy.',
  },
  {
    cat: 'Payments',
    q: 'How long do Fedwire, SEPA Instant, and USDC deposits take to credit?',
    a: 'USDC transfers from whitelisted custody vaults credit upon on-chain finality (typically under 3 minutes). SEPA Instant clears within minutes during TARGET2 windows, and Fedwire/SWIFT USD wires credit upon bank settlement confirmation.',
  },
];

const SYSTEM_STATUS = [
  { name: 'Exchange Matching Engine', status: 'Operational', latency: '14 ms' },
  { name: 'DvP Escrow Settlement Rail', status: 'Operational', latency: '99.99%' },
  { name: 'DRR Registry Synchronisation', status: 'Operational', latency: 'Real-time' },
  { name: 'USDC Custody Bridge', status: 'Operational', latency: 'Normal' },
];

const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'SUP-2094',
    subject: 'EUR SEPA Instant counterparty reference format verification',
    category: 'Wallets & Settlement Rails',
    priority: 'Standard',
    sla: '4h response SLA',
    status: 'In Review',
    updated: '26 Dec · 10:15',
  },
  {
    id: 'SUP-2081',
    subject: 'Whitelist secondary USDC custody address for Horizon Credit Fund',
    category: 'KYB & Whitelist Eligibility',
    priority: 'High',
    sla: '1h response SLA',
    status: 'Resolved',
    updated: '23 Dec · 16:40',
  },
];

export function SupportCenterPage({
  currentUser,
  onNavigate,
}: {
  currentUser: InstitutionalUser;
  onNavigate: (path: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [ticketOpen, setTicketOpen] = useState(false);

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Tokenised DRR Trading');
  const [priority, setPriority] = useState<'Standard' | 'High' | 'Urgent'>('Standard');
  const [details, setDetails] = useState('');

  const visibleFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter(f => !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q));
  }, [query]);

  const submitTicket = () => {
    if (!subject.trim()) {
      toast.error('Please enter a ticket subject.');
      return;
    }
    const created: SupportTicket = {
      id: `SUP-${2100 + Math.floor(Math.random() * 800)}`,
      subject: subject.trim(),
      category,
      priority,
      sla: priority === 'Urgent' ? '15m response SLA' : priority === 'High' ? '1h response SLA' : '4h response SLA',
      status: 'Open',
      updated: 'Just now',
    };
    setTickets(prev => [created, ...prev]);
    setSubject('');
    setDetails('');
    setTicketOpen(false);
    toast.success(`Support ticket opened (${created.id})`, {
      description: `Assigned to BoldFi Trade Operations Desk · ${created.sla}.`,
    });
  };

  return (
    <PageShell className="space-y-6">
      {/* Hero */}
      <div className="glass-panel rounded-[26px] border border-white/80 p-6 sm:p-8 dark:border-white/[0.11]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <StatusBadge label="24/5 Institutional Operations Coverage" tone="success" />
            <h1 className="mt-3 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
              Help &amp; Support Center
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Search operational documentation, verify real-time exchange rail status, or open a priority ticket directly with our trade operations and settlement desk.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" className="h-9 rounded-xl text-xs font-semibold" onClick={() => onNavigate('/about')}>
              Contact Regional Desk
            </Button>
            <Button size="sm" className="h-9 gap-1.5 rounded-xl text-xs font-semibold" onClick={() => setTicketOpen(true)}>
              <MessageSquarePlus className="size-3.5" /> Open Support Ticket
            </Button>
          </div>
        </div>

        <div className="relative mt-6 max-w-2xl">
          <Search className="pointer-events-none absolute top-3 left-3.5 size-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search settlement timing, TSAS approvals, OTC RFQs, USDC wallets…"
            className="h-11 rounded-xl bg-white/85 pl-10 text-sm dark:bg-white/[0.06]"
          />
        </div>
      </div>

      {/* Live System Status Bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SYSTEM_STATUS.map(sys => (
          <Card key={sys.name} className="glass-card flex items-center justify-between gap-2 rounded-2xl border border-white/80 px-4 py-3.5 text-xs dark:border-white/[0.11]">
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">{sys.name}</p>
              <p className="text-[10.5px] text-muted-foreground">{sys.latency}</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="size-3" /> {sys.status}
            </span>
          </Card>
        ))}
      </div>

      {/* Help Topics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {HELP_TOPICS.map(({ id, icon: Icon, title, text }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setQuery(title.split(' ')[0]);
              toast.info(`Filtered help topics for ${title}`);
            }}
            className="glass-card flex flex-col gap-2.5 rounded-2xl border border-white/80 p-5 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 dark:border-white/[0.11]"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <Icon className="size-5" />
            </span>
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">{text}</p>
          </button>
        ))}
      </div>

      {/* Searchable FAQ Accordion */}
      <Card className="glass-card rounded-2xl border border-white/80 p-6 dark:border-white/[0.11]">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Frequently Asked Questions</h2>
          {query && (
            <button type="button" onClick={() => setQuery('')} className="text-xs font-semibold text-primary hover:underline">
              Clear search
            </button>
          )}
        </div>
        <div className="divide-y divide-border/60">
          {visibleFaqs.map((faq, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={faq.q} className="py-3">
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary">{faq.cat}</span>
                    <p className="text-sm font-semibold text-foreground">{faq.q}</p>
                  </div>
                  <ChevronDown className={cn('size-4 shrink-0 text-muted-foreground transition-transform', expanded && 'rotate-180')} />
                </button>
                {expanded && (
                  <p className="mt-2 max-w-4xl text-xs leading-relaxed text-muted-foreground">{faq.a}</p>
                )}
              </div>
            );
          })}
          {visibleFaqs.length === 0 && (
            <p className="py-6 text-center text-xs text-muted-foreground">No matching questions found. Open a ticket and our desk will respond promptly.</p>
          )}
        </div>
      </Card>

      {/* Active Support Tickets */}
      <Card className="glass-card rounded-2xl border border-white/80 p-6 dark:border-white/[0.11]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Headphones className="size-4 text-primary" />
            <h2 className="text-base font-semibold">My Support Tickets ({tickets.length})</h2>
          </div>
          <span className="text-xs text-muted-foreground">
            Institution: <strong className="text-foreground">{currentUser.institution}</strong>
          </span>
        </div>
        <div className="space-y-2.5">
          {tickets.map(t => (
            <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-4 text-xs">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-primary">{t.id}</span>
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">{t.category}</span>
                  <span className="text-[10.5px] text-muted-foreground">{t.sla}</span>
                </div>
                <p className="mt-1 font-semibold text-foreground">{t.subject}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-[11px] text-muted-foreground">{t.updated}</span>
                <StatusBadge label={t.status} tone={t.status === 'Resolved' ? 'success' : t.status === 'In Review' ? 'info' : 'warning'} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Open Ticket Modal */}
      <Dialog open={ticketOpen} onOpenChange={v => !v && setTicketOpen(false)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base">Open Institutional Support Ticket</DialogTitle>
            <DialogDescription className="text-xs">
              Routed directly to BoldFi’s trade operations and settlement desk for {currentUser.institution}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1 text-xs">
            <div className="space-y-1.5">
              <Label className="text-xs">Subject</Label>
              <Input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Brief summary of the operational request" className="h-9 text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {HELP_TOPICS.map(t => (
                      <SelectItem key={t.id} value={t.title} className="text-xs">{t.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Priority</Label>
                <Select value={priority} onValueChange={v => setPriority(v as 'Standard' | 'High' | 'Urgent')}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Standard" className="text-xs">Standard (4h SLA)</SelectItem>
                    <SelectItem value="High" className="text-xs">High (1h SLA)</SelectItem>
                    <SelectItem value="Urgent" className="text-xs">Urgent Settlement (15m SLA)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Details / Affected DRR or Payment Reference</Label>
              <Textarea rows={4} value={details} onChange={e => setDetails(e.target.value)} placeholder="Include DRR ID, trade reference, wallet rail, or timestamp if applicable…" className="text-xs" />
            </div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setTicketOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={submitTicket}>Submit Ticket</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
