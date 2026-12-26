import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Globe2,
  Languages,
  Send,
  ShieldAlert,
  ShieldCheck,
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
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { StatusBadge } from '../ui-kit';
import type { RecoveryMandateItem, RecoveryPartnerProfile } from './recovery-data';

type PartnerTab = 'overview' | 'capabilities' | 'jurisdictions' | 'performance' | 'compliance';

const TABS: { id: PartnerTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'capabilities', label: 'Capabilities & Terms' },
  { id: 'jurisdictions', label: 'Jurisdiction Matrix' },
  { id: 'performance', label: 'Performance Cohort' },
  { id: 'compliance', label: 'Licences & References' },
];

export function RecoveryPartnerDetail({
  partner,
  mandates,
  onBack,
}: {
  partner: RecoveryPartnerProfile;
  mandates: RecoveryMandateItem[];
  onBack: () => void;
}) {
  const [tab, setTab] = useState<PartnerTab>('overview');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [mandateId, setMandateId] = useState(mandates[0]?.id ?? '');
  const [inviteNote, setInviteNote] = useState('');

  const utilPct = Math.round((partner.activeCases / Math.max(1, partner.maxCaseCapacity)) * 100);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3.5 py-1.5 text-xs font-semibold text-muted-foreground shadow-xs backdrop-blur-md transition-colors hover:text-primary dark:border-white/[0.10] dark:bg-white/[0.06]"
      >
        <ArrowLeft className="size-3.5" /> Back to Partner Discovery
      </button>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <Card className="glass-panel rounded-[24px] border border-white/85 p-6 dark:border-white/[0.11]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <span className={cn('grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-base font-bold text-white shadow-sm', partner.accent)}>
                  {partner.initials}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      label={partner.qualification}
                      tone={partner.qualification === 'Approved' ? 'success' : 'warning'}
                    />
                    <span className="font-mono text-[11px] text-muted-foreground">{partner.registrationNo}</span>
                  </div>
                  <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em]">{partner.name}</h1>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {partner.entityType} · HQ: <strong className="text-foreground">{partner.hqCountry}</strong> · Verified {partner.verifiedDate}
                  </p>
                </div>
              </div>
              <Button size="sm" className="gap-1.5 rounded-full px-4 text-xs" onClick={() => setInviteOpen(true)}>
                <Send className="size-3.5" /> Invite to Mandate
              </Button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{partner.description}</p>

            <div className="mt-5 flex gap-1.5 overflow-x-auto border-t border-border/60 pt-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {TABS.map(t => (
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
            <Card className="glass-card space-y-5 rounded-2xl border border-white/85 p-6 text-xs dark:border-white/[0.11]">
              <h2 className="text-base font-semibold">Operational Profile</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                  <p className="text-[10.5px] text-muted-foreground">Completed (24m)</p>
                  <p className="mt-0.5 text-xl font-semibold tabular-nums">{partner.casesCompleted24m}</p>
                </div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                  <p className="text-[10.5px] text-muted-foreground">Avg First Contact</p>
                  <p className="mt-0.5 text-xl font-semibold tabular-nums">{partner.avgFirstContactDays}d</p>
                </div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                  <p className="text-[10.5px] text-muted-foreground">Avg Resolution</p>
                  <p className="mt-0.5 text-xl font-semibold tabular-nums">{partner.avgResolutionDays}d</p>
                </div>
              </div>
              <div className="space-y-2 border-t border-border/60 pt-4">
                <div className="flex justify-between">
                  <span className="font-semibold">Available Case Capacity</span>
                  <span className="tabular-nums">{partner.activeCases} / {partner.maxCaseCapacity} active ({utilPct}%)</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className={cn('h-full rounded-full', utilPct > 80 ? 'bg-amber-500' : 'bg-emerald-500')} style={{ width: `${utilPct}%` }} />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                  <p className="flex items-center gap-1.5 font-semibold"><Globe2 className="size-3.5 text-primary" /> Jurisdictions</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {partner.jurisdictions.map(j => <span key={j} className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">{j}</span>)}
                  </div>
                </div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-3.5">
                  <p className="flex items-center gap-1.5 font-semibold"><Languages className="size-3.5 text-primary" /> Languages</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {partner.languages.map(l => <span key={l} className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium">{l}</span>)}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {tab === 'capabilities' && (
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 text-xs dark:border-white/[0.11]">
              <h2 className="text-base font-semibold">Services, Asset Classes &amp; Commercial Models</h2>
              <div className="space-y-3">
                <div>
                  <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-primary">Recovery Services</p>
                  <div className="flex flex-wrap gap-1.5">
                    {partner.services.map(s => <span key={s} className="rounded-full border border-border/70 bg-background/70 px-3 py-1 font-medium">{s}</span>)}
                  </div>
                </div>
                <div>
                  <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-primary">Asset Specialisations</p>
                  <div className="flex flex-wrap gap-1.5">
                    {partner.assetClasses.map(a => <span key={a} className="rounded-full bg-primary/10 px-3 py-1 font-medium text-primary">{a}</span>)}
                  </div>
                </div>
                <div className="rounded-xl border border-border/60 bg-background/65 p-4">
                  <p className="font-semibold">Indicative Commercial Terms</p>
                  <p className="mt-1 text-muted-foreground">{partner.commercialModels.join(' · ')} — <strong className="text-foreground">{partner.typicalFeeRange}</strong></p>
                </div>
              </div>
            </Card>
          )}

          {tab === 'jurisdictions' && (
            <Card className="glass-card overflow-hidden rounded-2xl border border-white/85 dark:border-white/[0.11]">
              <div className="border-b border-border/60 px-5 py-4">
                <h2 className="text-base font-semibold">Jurisdiction Licensing &amp; Permitted Activities</h2>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Country / Office</TableHead>
                      <TableHead>Licence / Registration</TableHead>
                      <TableHead>Permitted Scope</TableHead>
                      <TableHead>Local Counsel</TableHead>
                      <TableHead>Verified</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {partner.jurisdictionMatrix.map(row => (
                      <TableRow key={row.country}>
                        <TableCell className="text-xs"><p className="font-semibold">{row.country}</p><p className="text-[10.5px] text-muted-foreground">{row.office}</p></TableCell>
                        <TableCell className="text-xs">{row.licence}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{row.permittedActivities}</TableCell>
                        <TableCell><StatusBadge label={row.requiresLocalCounsel ? 'Required' : 'In-House'} tone={row.requiresLocalCounsel ? 'warning' : 'success'} /></TableCell>
                        <TableCell className="text-xs">{row.lastVerified}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}

          {tab === 'performance' && (
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 text-xs dark:border-white/[0.11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold">Cohort-Segmented Performance</h2>
                <StatusBadge label="Historical · Not Guaranteed" tone="warning" />
              </div>
              <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-4">
                <p className="text-[10.5px] uppercase tracking-wider text-primary font-bold">Reported Recovery Rate</p>
                <p className="mt-1 text-3xl font-semibold text-primary tabular-nums">{partner.reportedRecoveryRatePct}%</p>
                <p className="mt-1 text-[11.5px] text-muted-foreground"><strong>Cohort:</strong> {partner.recoveryCohort}</p>
                <p className="text-[11px] text-muted-foreground"><strong>Measurement window:</strong> {partner.measurementPeriod}</p>
              </div>
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-3 text-amber-800 dark:text-amber-200">
                <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                <p>Reported historical recovery outcomes reflect prior closed cohorts only and do not represent a guaranteed recovery result for new mandates.</p>
              </div>
            </Card>
          )}

          {tab === 'compliance' && (
            <Card className="glass-card space-y-4 rounded-2xl border border-white/85 p-6 text-xs dark:border-white/[0.11]">
              <h2 className="text-base font-semibold">Insurance, Verification &amp; Institutional References</h2>
              <div className="rounded-xl border border-border/60 bg-background/65 p-4">
                <p className="flex items-center gap-1.5 font-semibold"><ShieldCheck className="size-4 text-emerald-600" /> Professional Indemnity</p>
                <p className="mt-1 text-muted-foreground">{partner.indemnityCover}</p>
              </div>
              <div className="space-y-2">
                <p className="font-semibold">Institutional References</p>
                {partner.references.map(r => (
                  <div key={r.institution} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/65 px-4 py-3">
                    <div>
                      <p className="font-semibold">{r.institution}</p>
                      <p className="text-[11px] text-muted-foreground">{r.scope}</p>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">{r.year}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="lg:col-span-4">
          <div className="sticky top-[96px] space-y-4">
            <Card className="glass-panel space-y-3 rounded-[22px] border border-white/85 p-5 text-xs dark:border-white/[0.12]">
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <BadgeCheck className="size-4 text-primary" /> Authority Notice
              </p>
              <p className="leading-relaxed text-muted-foreground">
                Marketplace verification does not grant legal authority to collect, enforce, seize, or realise any asset. Actual powers arise only from executed mandates, powers of attorney, and local law.
              </p>
              <div className="space-y-1.5 border-t border-border/60 pt-3">
                <p className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="size-3.5" /> KYB &amp; UBO Verified</p>
                <p className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="size-3.5" /> AML / Sanctions Cleared</p>
                <p className="flex items-center gap-1.5 text-muted-foreground"><Building2 className="size-3.5" /> {partner.entityType}</p>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Invite {partner.name}</DialogTitle>
            <DialogDescription className="text-xs">Send a controlled mandate invitation subject to conflict &amp; confidentiality checks.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="space-y-1.5">
              <Label className="text-xs">Select Mandate</Label>
              <Select value={mandateId} onValueChange={setMandateId}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {mandates.map(m => <SelectItem key={m.id} value={m.id}>{m.id} — {m.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Textarea rows={3} value={inviteNote} onChange={e => setInviteNote(e.target.value)} placeholder="Scope expectations, confidentiality notice, or proposal deadline…" className="text-xs" />
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={() => { setInviteOpen(false); setInviteNote(''); toast.success(`Mandate invitation sent to ${partner.name}.`); }}>Send Invitation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
