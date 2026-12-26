import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MOTION_EASE } from './motion';

type AuthStep = 'credentials' | 'mfa' | 'reset';

export function LoginModal({
  open,
  onClose,
  onAuthenticated,
}: {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (email: string) => void;
}) {
  const [step, setStep] = useState<AuthStep>('credentials');
  const [email, setEmail] = useState('elena.vance@horizoncredit.io');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [mfaCode, setMfaCode] = useState('');
  const [error, setError] = useState('');

  const resetModal = () => {
    setError('');
    setStep('credentials');
    setMfaCode('');
    onClose();
  };

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Enter a valid institutional email address.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setStep('mfa');
  };

  const handleMfaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = mfaCode.replace(/\D/g, '');
    if (digits.length !== 6) {
      setError('Enter the 6-digit authenticator verification code.');
      return;
    }
    setError('');
    onAuthenticated(email.trim());
    toast.success('Authenticated to BoldFi Marketplace', {
      description: `Signed in as ${email.trim()} · KYB session verified.`,
    });
    resetModal();
  };

  const handleSso = () => {
    setError('');
    onAuthenticated(email.trim() || 'elena.vance@horizoncredit.io');
    toast.success('Enterprise SSO session verified', {
      description: 'Horizon Credit Fund · Hardware-attested identity.',
    });
    resetModal();
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim().includes('@')) {
      setError('Enter your registered institutional email.');
      return;
    }
    setError('');
    toast.success('Password reset instructions dispatched', {
      description: `Check ${email.trim()} for a time-limited verification link.`,
    });
    setStep('credentials');
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && resetModal()}>
      <DialogContent className="overflow-hidden rounded-[28px] border border-white/75 bg-white/92 p-0 shadow-[0_32px_90px_-28px_rgba(4,28,75,0.52),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:max-w-[440px] dark:border-white/[0.12] dark:bg-[#0d1728]/95">
        {/* Institutional Glass Header */}
        <div className="relative overflow-hidden bg-[linear-gradient(135deg,#041c4b_0%,#0a2f73_58%,#0052ff_100%)] px-6 pt-6 pb-5 text-white">
          <div aria-hidden="true" className="pointer-events-none absolute -top-10 -right-10 size-40 rounded-full bg-cyan-400/25 blur-2xl" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent" />

          <div className="relative flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[12px] border border-white/80 bg-white/95 shadow-md">
              <img
                src={`${import.meta.env.BASE_URL}boldfi-mark.png`}
                alt="BoldFi"
                className="size-6 object-contain"
                onError={event => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </span>
            <div>
              <DialogTitle className="font-display text-lg font-semibold tracking-tight text-white">
                {step === 'credentials'
                  ? 'Institutional Sign In'
                  : step === 'mfa'
                    ? 'Two-Factor Verification'
                    : 'Reset Credentials'}
              </DialogTitle>
              <DialogDescription className="text-[11.5px] text-white/80">
                {step === 'credentials'
                  ? 'BoldFi Unified Receivables & DRR Marketplace'
                  : step === 'mfa'
                    ? 'Verify with your authenticator app or hardware key'
                    : 'Recover access to your institutional account'}
              </DialogDescription>
            </div>
          </div>
        </div>

        {/* Animated Form Body */}
        <div className="px-6 py-5">
          <AnimatePresence mode="wait">
            {step === 'credentials' && (
              <motion.form
                key="credentials"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2, ease: MOTION_EASE }}
                onSubmit={handleCredentialsSubmit}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="login-email" className="text-xs font-semibold">
                    Work Email
                  </Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                    <Input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="name@institution.com"
                      className="h-10 rounded-xl pl-9 text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="login-password" className="text-xs font-semibold">
                      Password
                    </Label>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setStep('reset');
                      }}
                      className="text-[11px] font-semibold text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="h-10 rounded-xl pr-9 pl-9 text-xs sm:text-sm"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword(v => !v)}
                      className="absolute top-2.5 right-3 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={e => setRememberDevice(e.target.checked)}
                    className="size-3.5 rounded accent-primary"
                  />
                  Trust this institutional device for 12 hours
                </label>

                {error && (
                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/8 px-3 py-2 text-[11.5px] font-medium text-rose-600 dark:text-rose-300">
                    {error}
                  </p>
                )}

                <Button type="submit" className="h-10 w-full gap-1.5 rounded-full text-xs font-semibold shadow-sm">
                  Continue to MFA <ArrowRight className="size-3.5" />
                </Button>

                <div className="relative flex items-center py-0.5">
                  <span className="h-px flex-1 bg-border/70" />
                  <span className="px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    or
                  </span>
                  <span className="h-px flex-1 bg-border/70" />
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSso}
                  className="h-10 w-full gap-2 rounded-full border-border/80 bg-white/70 text-xs font-semibold hover:border-primary/40 hover:bg-primary/[0.04] dark:bg-white/[0.04]"
                >
                  <Building2 className="size-4 text-primary" />
                  Continue with Enterprise SSO
                </Button>
              </motion.form>
            )}

            {step === 'mfa' && (
              <motion.form
                key="mfa"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2, ease: MOTION_EASE }}
                onSubmit={handleMfaSubmit}
                className="space-y-4"
              >
                <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-primary/[0.05] p-3 text-xs">
                  <KeyRound className="mt-0.5 size-4 shrink-0 text-primary" />
                  <p className="text-muted-foreground">
                    Enter the 6-digit code from your authenticator app for <strong className="text-foreground">{email}</strong>.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="mfa-code" className="text-xs font-semibold">
                    6-Digit Verification Code
                  </Label>
                  <Input
                    id="mfa-code"
                    inputMode="numeric"
                    maxLength={6}
                    autoFocus
                    value={mfaCode}
                    onChange={e => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="h-12 rounded-xl text-center font-mono text-xl font-semibold tracking-[0.4em] tabular-nums"
                  />
                </div>

                {error && (
                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/8 px-3 py-2 text-[11.5px] font-medium text-rose-600 dark:text-rose-300">
                    {error}
                  </p>
                )}

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 gap-1 rounded-full px-4 text-xs"
                    onClick={() => {
                      setError('');
                      setStep('credentials');
                    }}
                  >
                    <ArrowLeft className="size-3.5" /> Back
                  </Button>
                  <Button type="submit" className="h-10 flex-1 gap-1.5 rounded-full text-xs font-semibold">
                    <CheckCircle2 className="size-3.5" /> Verify &amp; Sign In
                  </Button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMfaCode('482910');
                    toast.info('Verification code ready — click Verify & Sign In.');
                  }}
                  className="block w-full text-center text-[11px] font-medium text-primary hover:underline"
                >
                  Use authenticator backup code
                </button>
              </motion.form>
            )}

            {step === 'reset' && (
              <motion.form
                key="reset"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2, ease: MOTION_EASE }}
                onSubmit={handleReset}
                className="space-y-4"
              >
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Enter your institutional email address. If registered and verified, we will send a time-limited credential recovery link.
                </p>
                <div className="space-y-1.5">
                  <Label htmlFor="reset-email" className="text-xs font-semibold">
                    Registered Email
                  </Label>
                  <Input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="h-10 rounded-xl text-xs sm:text-sm"
                  />
                </div>
                {error && (
                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/8 px-3 py-2 text-[11.5px] font-medium text-rose-600">
                    {error}
                  </p>
                )}
                <div className="flex gap-2">
                  <Button type="button" variant="outline" className="h-10 rounded-full px-4 text-xs" onClick={() => setStep('credentials')}>
                    Back
                  </Button>
                  <Button type="submit" className="h-10 flex-1 rounded-full text-xs font-semibold">
                    Send Reset Link
                  </Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <p className="mt-5 flex items-center justify-center gap-1.5 border-t border-border/50 pt-3.5 text-[10.5px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-emerald-600" />
            Protected by institutional KYB, MFA &amp; audit logging
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
