import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Globe2,
  Mail,
  MapPin,
  Scale,
  Send,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import type { InstitutionalUser } from './types';
import { handleImgFallback, PageShell, resolveAssetImage, StatusBadge } from './ui-kit';

const REGIONAL_DESKS = [
  { city: 'London', role: 'Global Headquarters & Primary Structuring', address: 'One Canada Square, Canary Wharf, London E14 5AB', email: 'london@boldfi.institutional', hours: '08:00 – 19:00 GMT' },
  { city: 'Dubai (DIFC)', role: 'MENA & GCC Trade Finance Desk', address: 'Gate Village Building 8, DIFC, Dubai', email: 'mena@boldfi.institutional', hours: '08:30 – 18:00 GST' },
  { city: 'Amsterdam', role: 'EEA Tokenisation & SPV Governance', address: 'Zuidplein 126, 1077 XV Amsterdam', email: 'europe@boldfi.institutional', hours: '08:30 – 18:00 CET' },
  { city: 'Nairobi', role: 'East Africa Export & Recovery Operations', address: 'Delta Corner Annex, Westlands, Nairobi', email: 'eastafrica@boldfi.institutional', hours: '08:30 – 17:30 EAT' },
];

const GOVERNANCE_PILLARS = [
  { icon: ShieldCheck, title: 'Independent Asset Verification', text: 'Every receivable is originated and verified inside participant portals with separate KYB, asset existence, legal, and AML status checks.' },
  { icon: Scale, title: 'Trustee-Held Legal Title', text: 'Tokenised DRRs map strictly to beneficial interests administered by independent regulated SPV trustees under governing law.' },
  { icon: Wallet, title: 'Segregated DvP Custody', text: 'Client USD, EUR, GBP, and USDC settlement balances are ring-fenced from BoldFi operating funds and settle strictly on dual-signatory TSAS instructions.' },
  { icon: Building2, title: 'Institutional-Only Venue', text: 'Access is restricted to verified banks, private credit funds, licensed factoring desks, and accredited enforcement partners.' },
];

export function AboutContactPage({
  currentUser,
  onNavigate,
}: {
  currentUser: InstitutionalUser;
  onNavigate: (path: string) => void;
}) {
  const [name, setName] = useState(currentUser.name);
  const [institution, setInstitution] = useState(currentUser.institution);
  const [email, setEmail] = useState(currentUser.email);
  const [topic, setTopic] = useState('OTC & Liquidity Partnership');
  const [message, setMessage] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error('Please enter your inquiry message.');
      return;
    }
    const ref = `INQ-${7200 + Math.floor(Math.random() * 2000)}`;
    setSubmittedRef(ref);
    setMessage('');
    toast.success(`Inquiry received (${ref})`, {
      description: 'Our institutional coverage team will respond within one business day.',
    });
  };

  return (
    <PageShell className="space-y-8">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/30 bg-[#041c4b] px-6 py-10 text-white shadow-[0_28px_70px_-28px_rgba(4,28,75,0.55)] sm:px-10 sm:py-14">
        <img
          src={resolveAssetImage('images/hero-exchange.jpg')}
          alt=""
          aria-hidden="true"
          onError={handleImgFallback}
          className="pointer-events-none absolute inset-0 size-full object-cover opacity-45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041c4b]/92 via-[#041c4b]/78 to-[#0052ff]/35"
        />
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#c6e0ff] backdrop-blur-md">
            <Globe2 className="size-3.5 text-[#00e6b8]" /> About BoldFi Institutional Exchange
          </span>
          <h1 className="mt-4 text-3xl leading-[1.1] font-semibold tracking-[-0.03em] sm:text-4xl">
            Connecting real-world trade receivables with institutional capital.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
            BoldFi operates the unified institutional venue for expressions of interest, tokenised Digital Receivable Record trading, bilateral factoring &amp; OTC execution, liquidation auctions, and regulated recovery mandates across EMEA.
          </p>
        </div>
      </section>

      {/* Governance & Trust Pillars */}
      <section>
        <div className="mb-4">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">Architecture &amp; Governance</p>
          <h2 className="mt-0.5 text-xl font-semibold tracking-tight sm:text-2xl">Built for institutional fiduciary standards</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {GOVERNANCE_PILLARS.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="glass-card flex flex-col gap-3 rounded-2xl border border-white/80 p-5 dark:border-white/[0.11]">
              <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <h3 className="text-sm font-semibold text-foreground">{title}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Regional Desks + Contact Form */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">Global Footprint</p>
            <h2 className="mt-0.5 text-xl font-semibold tracking-tight">Regional Coverage Desks</h2>
          </div>
          <div className="space-y-3">
            {REGIONAL_DESKS.map(desk => (
              <Card key={desk.city} className="glass-card space-y-1.5 rounded-2xl border border-white/80 p-4 text-xs dark:border-white/[0.11]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{desk.city}</p>
                  <StatusBadge label={desk.hours} tone="neutral" />
                </div>
                <p className="font-medium text-primary">{desk.role}</p>
                <p className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="size-3.5 shrink-0" /> {desk.address}
                </p>
                <p className="flex items-center gap-1.5 text-muted-foreground">
                  <Mail className="size-3.5 shrink-0 text-primary" /> {desk.email}
                </p>
              </Card>
            ))}
          </div>
        </div>

        <Card className="glass-panel rounded-2xl border border-white/85 p-6 lg:col-span-7 dark:border-white/[0.12]">
          <h2 className="text-lg font-semibold">Contact Our Institutional Team</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            For bespoke liquidity lines, SPV tokenisation enquiries, onboarding partnerships, or executive briefings.
          </p>

          {submittedRef && (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-3.5 text-xs text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>
                Inquiry logged under reference <strong className="font-mono">{submittedRef}</strong>. Expect a reply within one business day.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Full Name</Label>
                <Input value={name} onChange={e => setName(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Institution</Label>
                <Input value={institution} onChange={e => setInstitution(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Corporate Email</Label>
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Inquiry Topic</Label>
                <Select value={topic} onValueChange={setTopic}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[
                      'OTC & Liquidity Partnership',
                      'Institutional Onboarding & KYB',
                      'Trustee & Legal Structuring',
                      'API & Settlement Connectivity',
                      'Press & Investor Relations',
                    ].map(t => (
                      <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Message</Label>
              <Textarea
                rows={5}
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Share your mandate focus, target jurisdictions, or partnership inquiry…"
                className="text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/support')}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Need immediate operational help? Visit Help &amp; Support →
              </button>
              <Button type="submit" size="sm" className="h-10 gap-1.5 rounded-xl px-5 text-xs font-semibold">
                <Send className="size-3.5" /> Send Inquiry
              </Button>
            </div>
          </form>
        </Card>
      </section>
    </PageShell>
  );
}
