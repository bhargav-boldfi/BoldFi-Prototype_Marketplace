import { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import {
  formatMoneyExact,
  type InstitutionalUser,
  type Opportunity,
  type TokenInstrument,
  type WalletAccount,
} from './types';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  action?: { label: string; path: string };
}

const QUICK_PROMPTS = [
  'Best live tDRR yield today?',
  'Check my available wallet cash',
  'Show A- rated primary pools',
  'Indicative OTC factoring rates',
];

export function AiAssistantDrawer({
  open,
  onClose,
  currentUser,
  opportunities,
  tokenInstruments,
  wallets,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  currentUser: InstitutionalUser;
  opportunities: Opportunity[];
  tokenInstruments: TokenInstrument[];
  wallets: WalletAccount[];
  onNavigate: (path: string) => void;
}) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      role: 'assistant',
      text: `Hello ${currentUser.name.split(' ')[0]}. I can surface live tokenised DRR yields, summarize open opportunities for ${currentUser.institution}, check segregated wallet liquidity, or route you to the OTC & trading desks.`,
    },
  ]);

  const buildReply = (prompt: string): ChatMessage => {
    const q = prompt.toLowerCase();

    if (q.includes('yield') || q.includes('tdrr') || q.includes('trade') || q.includes('token')) {
      const top = [...tokenInstruments].sort((a, b) => b.ytmPct - a.ytmPct)[0];
      return {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: `Highest live tokenised DRR yield is currently ${top.symbol} (${top.name}) at ${top.ytmPct.toFixed(1)}% YTM, last quoted at ${top.lastPricePct.toFixed(2)}% of par (${top.rating}, matures ${top.maturity}). Settlement is ${top.settlement}.`,
        action: { label: `Trade ${top.symbol}`, path: `/trade?symbol=${top.symbol}` },
      };
    }

    if (q.includes('wallet') || q.includes('cash') || q.includes('balance') || q.includes('usd') || q.includes('eur')) {
      const summary = wallets
        .map(w => `${w.currency}: ${formatMoneyExact(w.available, w.currency)}`)
        .join(' · ');
      return {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: `Available balances across your verified settlement rails — ${summary}. Ring-fenced escrow holds are excluded from available trading cash.`,
        action: { label: 'Open Wallet & Payments', path: '/wallet' },
      };
    }

    if (q.includes('otc') || q.includes('factor') || q.includes('forfait') || q.includes('rfq')) {
      return {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: `Indicative OTC factoring ranges: Western Europe IG (7.2%–8.1% p.a.), GCC Insured Trade (8.1%–9.2% p.a.), and Sub-Saharan Export USD (9.8%–11.4% p.a.). Bilateral token blocks clear T+0 DvP.`,
        action: { label: 'Open Factoring & OTC Desk', path: '/otc' },
      };
    }

    if (q.includes('primary') || q.includes('a-') || q.includes('pool') || q.includes('eoi')) {
      const topOp = opportunities.find(o => o.market === 'primary' && o.riskGrade === 'A-') ?? opportunities[0];
      return {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: `Top investment-grade primary opportunity: ${topOp.drrId} — ${topOp.title}. Requesting ${formatMoneyExact(topOp.headlineAmount, topOp.currency)} at ${topOp.indicativeRate} (${topOp.riskGrade}, ${topOp.jurisdiction}).`,
        action: { label: `Inspect ${topOp.drrId}`, path: `/assets/${topOp.drrId}` },
      };
    }

    if (q.includes('liquidat') || q.includes('auction') || q.includes('distressed')) {
      const liq = opportunities.find(o => o.market === 'liquidation');
      return {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: liq
          ? `Featured liquidation auction: ${liq.drrId} (${liq.title}), reserve ${formatMoneyExact(liq.headlineAmount, liq.currency)} (${liq.indicativeRate}). Bidding deadline: ${liq.deadline}.`
          : 'Open the Liquidation Market to view active distressed auctions and sealed-bid opportunities.',
        action: { label: 'Explore Liquidation Market', path: '/marketplace/liquidation' },
      };
    }

    return {
      id: `a-${Date.now()}`,
      role: 'assistant',
      text: `I found ${opportunities.length} verified marketplace opportunities and ${tokenInstruments.length} live tokenised DRR instruments. Ask me about live tDRR yields, wallet balances, primary EOI pools, liquidation auctions, or OTC factoring pricing.`,
      action: { label: 'Browse All Markets', path: '/search' },
    };
  };

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: clean };
    const reply = buildReply(clean);
    setMessages(prev => [...prev, userMsg, reply]);
    setInput('');
  };

  return (
    <Sheet open={open} onOpenChange={v => !v && onClose()}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border/60 bg-gradient-to-br from-primary/[0.08] via-white to-cyan-400/[0.08] px-5 py-4 dark:from-primary/[0.16] dark:via-[#0d1728] dark:to-transparent">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#0052ff] to-[#00a8ff] text-white shadow-sm">
              <Sparkles className="size-4.5" />
            </span>
            <div>
              <SheetTitle className="text-base leading-tight">BoldFi AI Assistant</SheetTitle>
              <SheetDescription className="text-[11px]">
                Real-time institutional market &amp; treasury copilot
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {/* Conversation Area */}
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={cn(
                'flex items-start gap-2.5',
                msg.role === 'user' && 'flex-row-reverse',
              )}
            >
              <span
                className={cn(
                  'grid size-7 shrink-0 place-items-center rounded-full text-xs',
                  msg.role === 'assistant'
                    ? 'bg-primary/10 text-primary'
                    : 'bg-[#041c4b] text-white',
                )}
              >
                {msg.role === 'assistant' ? <Bot className="size-3.5" /> : <User className="size-3.5" />}
              </span>
              <div
                className={cn(
                  'max-w-[82%] space-y-2 rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed',
                  msg.role === 'assistant'
                    ? 'border border-border/70 bg-muted/45 text-foreground'
                    : 'bg-primary text-white',
                )}
              >
                <p>{msg.text}</p>
                {msg.action && (
                  <Button
                    size="xs"
                    variant="outline"
                    className="h-7 gap-1 rounded-lg bg-white text-[11px] font-semibold text-primary hover:bg-primary/5 dark:bg-[#0d1728]"
                    onClick={() => {
                      onNavigate(msg.action!.path);
                      onClose();
                    }}
                  >
                    {msg.action.label} <ArrowRight className="size-3" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Quick Prompts + Composer */}
        <div className="space-y-3 border-t border-border/60 bg-background/80 p-4 backdrop-blur-md">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map(p => (
              <button
                key={p}
                type="button"
                onClick={() => sendMessage(p)}
                className="rounded-full border border-border/70 bg-white px-2.5 py-1 text-[10.5px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary dark:bg-white/[0.04]"
              >
                {p}
              </button>
            ))}
          </div>

          <form
            onSubmit={e => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2"
          >
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about yields, wallets, EOIs, or OTC rates…"
              className="h-10 rounded-xl text-xs"
            />
            <Button type="submit" size="icon" className="size-10 shrink-0 rounded-xl" aria-label="Send message">
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
