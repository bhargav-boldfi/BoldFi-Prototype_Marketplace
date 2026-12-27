import { useState } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowLeftRight,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  Building2,
  CandlestickChart,
  ChevronDown,
  CircleHelp,
  Compass,
  Gavel,
  Info,
  Landmark,
  LogOut,
  Mail,
  Menu,
  Repeat2,
  ShieldCheck,
  Sparkles,
  Tag,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { InstitutionalUser } from './types';

const EASE = [0.22, 1, 0.36, 1] as const;

const dockIconButton =
  'relative isolate flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-white/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 dark:hover:bg-white/[0.08]';

const actionCircleButton =
  'relative flex size-9 shrink-0 items-center justify-center rounded-full border border-white/85 bg-white/65 text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_12px_-6px_rgba(15,23,42,0.16)] backdrop-blur-xl transition-all duration-150 hover:border-primary/35 hover:bg-white/95 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 dark:border-white/[0.12] dark:bg-white/[0.06] dark:shadow-none dark:hover:bg-white/[0.12]';

const tooltipPanelClass =
  'z-[100] rounded-lg border border-white/15 bg-[#0f1c34]/94 px-2.5 py-1.5 text-[11px] font-medium tracking-wide text-white shadow-[0_12px_32px_-8px_rgba(15,23,42,0.48)] backdrop-blur-xl';

interface DockNavItem {
  id: string;
  title: string;
  path: string;
  icon: LucideIcon;
}

const NAV_LINKS: DockNavItem[] = [
  { id: 'home', title: 'Explore Marketplace', path: '/marketplace', icon: Compass },
  { id: 'primary', title: 'Primary Financing', path: '/marketplace/primary', icon: Landmark },
  { id: 'secondary', title: 'Secondary & DRR', path: '/marketplace/secondary', icon: Repeat2 },
  { id: 'liquidation', title: 'Liquidation Market', path: '/marketplace/liquidation', icon: Gavel },
  { id: 'recovery', title: 'Recovery & Enforcement', path: '/marketplace/recovery', icon: ShieldCheck },
  { id: 'trade', title: 'Tokenised DRR Trading Desk', path: '/trade', icon: CandlestickChart },
  { id: 'otc', title: 'Factoring & OTC Desk', path: '/otc', icon: ArrowLeftRight },
  { id: 'wallet', title: 'Wallet & Payments', path: '/wallet', icon: Wallet },
  { id: 'institutions', title: 'Institutional Directory', path: '/institutions', icon: Building2 },
];

const SECONDARY_LINKS: DockNavItem[] = [
  { id: 'workspace', title: 'My Workspace', path: '/my-boldfi', icon: BriefcaseBusiness },
  { id: 'about', title: 'About BoldFi', path: '/about', icon: Info },
  { id: 'contact', title: 'Contact Us', path: '/about', icon: Mail },
  { id: 'support', title: 'Help & Support', path: '/support', icon: CircleHelp },
];

export function TopNav({
  currentPath,
  currentUser,
  savedCount,
  unreadCount,
  isAuthenticated = true,
  onNavigate,
  onOpenAssistant,
  onOpenNotifications,
  onOpenLogin,
  onSignOut,
}: {
  currentPath: string;
  currentUser: InstitutionalUser;
  savedCount: number;
  unreadCount: number;
  isAuthenticated?: boolean;
  onNavigate: (path: string) => void;
  onOpenAssistant: () => void;
  onOpenNotifications: () => void;
  onOpenLogin?: () => void;
  onSignOut?: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isNavActive = (id: string) => {
    if (id === 'home') return currentPath === '/' || currentPath === '/marketplace';
    if (id === 'trade') return currentPath.startsWith('/trade');
    if (id === 'otc') return currentPath.startsWith('/otc');
    if (id === 'wallet') return currentPath.startsWith('/wallet');
    if (id === 'institutions') return currentPath.startsWith('/institutions');
    if (id === 'workspace') return currentPath.startsWith('/my-boldfi') || currentPath.startsWith('/transactions');
    if (id === 'support') return currentPath.startsWith('/support');
    if (id === 'about') return currentPath.startsWith('/about');
    if (id === 'contact') return currentPath.startsWith('/contact');
    return currentPath.startsWith(`/marketplace/${id}`);
  };

  const avatarSrc = currentUser.avatarSrc
    ? `${import.meta.env.BASE_URL}${currentUser.avatarSrc}`
    : undefined;

  return (
    <div className="sticky top-0 z-50 px-3 pt-3 sm:px-6 lg:px-10">
      <motion.header
        initial={{ y: -14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: EASE }}
        className="relative mx-auto max-w-[1440px] rounded-full border border-white/85 bg-white/68 shadow-[0_18px_46px_-22px_rgba(15,23,42,0.32),0_4px_16px_-8px_rgba(0,82,255,0.09),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl saturate-[185%] dark:border-white/[0.12] dark:bg-[#0d1728]/74 dark:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.14)]"
      >
        {/* Clipped specular rim & ambient glow inside the rounded capsule */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/95 to-transparent dark:via-white/25" />
          <div className="absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
          <div className="absolute -top-12 left-[24%] h-24 w-72 rounded-full bg-primary/[0.06] blur-2xl dark:bg-primary/[0.14]" />
          <div className="absolute -top-12 right-[16%] h-24 w-60 rounded-full bg-cyan-400/[0.07] blur-2xl dark:bg-cyan-400/[0.10]" />
        </div>

        <TooltipProvider delayDuration={180}>
          <div className="relative flex h-[60px] items-center justify-between gap-2 px-3 sm:px-4 lg:grid lg:h-[64px] lg:grid-cols-[minmax(150px,1fr)_auto_minmax(280px,1fr)] lg:gap-4 lg:px-4">
            {/* BRAND IDENTITY — crisp unclipped B ribbon mark optically centered */}
            <div className="flex min-w-0 items-center">
              <button
                type="button"
                onClick={() => onNavigate('/marketplace')}
                aria-label="Go to BoldFi Institutional Marketplace"
                className="group flex min-w-0 items-center gap-2.5 rounded-full py-1 pl-1 pr-2.5 text-left transition-colors hover:bg-white/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 dark:hover:bg-white/[0.06]"
              >
                <span className="relative grid size-9.5 shrink-0 place-items-center rounded-[12px] border border-white/90 bg-white/92 shadow-[0_6px_16px_-8px_rgba(0,82,255,0.34),inset_0_1px_0_rgba(255,255,255,0.98)] transition-all duration-150 group-hover:scale-[1.03] group-hover:border-primary/30 dark:border-white/[0.16] dark:bg-white/[0.92]">
                  <img
                    src={`${import.meta.env.BASE_URL}boldfi-mark.png`}
                    alt="BoldFi"
                    className="size-5.5 object-contain"
                    onError={event => {
                      event.currentTarget.style.display = 'none';
                    }}
                  />
                </span>

                <div className="hidden min-w-0 text-left sm:block">
                  <div className="flex items-start leading-none">
                    <span className="font-display text-[19px] font-semibold leading-none tracking-[-0.02em] text-foreground">
                      BoldFi
                    </span>
                    <span className="ml-0.5 text-[8.5px] font-semibold text-muted-foreground">™</span>
                  </div>
                  <p className="mt-0.5 hidden items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-primary xl:inline-flex">
                    <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                    Marketplace
                  </p>
                </div>
              </button>
            </div>

            {/* CENTERED ICON NAVIGATION DOCK */}
            <nav
              aria-label="Primary marketplace navigation"
              className="hidden items-center justify-center lg:flex"
            >
              <div className="relative flex items-center gap-0.5 rounded-full border border-white/80 bg-white/52 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_6px_18px_-12px_rgba(15,23,42,0.22)] backdrop-blur-xl dark:border-white/[0.10] dark:bg-white/[0.04]">
                {NAV_LINKS.map(item => {
                  const isActive = isNavActive(item.id);
                  const Icon = item.icon;

                  return (
                    <Tooltip key={item.id}>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={item.title}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={() => onNavigate(item.path)}
                          className={cn(
                            dockIconButton,
                            isActive && 'text-primary hover:bg-transparent hover:text-primary',
                          )}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="boldfi-mkt-active-nav"
                              transition={{ type: 'tween', duration: 0.2, ease: EASE }}
                              className="absolute inset-0 -z-10 rounded-full border border-primary/22 bg-gradient-to-b from-white/95 via-primary/[0.10] to-primary/[0.05] shadow-[0_6px_14px_-8px_rgba(0,82,255,0.42),inset_0_1px_0_rgba(255,255,255,0.95)] will-change-transform dark:from-primary/[0.26] dark:via-primary/[0.16] dark:to-primary/[0.10]"
                            />
                          )}
                          <Icon
                            className={cn(
                              'size-[16.5px] transition-colors duration-150',
                              isActive && 'stroke-[2.2px]',
                            )}
                          />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" sideOffset={12} className={tooltipPanelClass}>
                        <span className="whitespace-nowrap">{item.title}</span>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </nav>

            {/* SECONDARY UTILITY GLASS NAV DOCK + ACCOUNT */}
            <div className="flex min-w-0 items-center justify-end justify-self-end gap-2">
              <div
                aria-label="Secondary navigation dock"
                className="flex items-center gap-0.5 rounded-full border border-white/80 bg-white/52 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_6px_18px_-12px_rgba(15,23,42,0.20)] backdrop-blur-xl dark:border-white/[0.10] dark:bg-white/[0.04]"
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Notifications"
                      onClick={onOpenNotifications}
                      className={dockIconButton}
                    >
                      <Bell className="size-[16px]" />
                      {unreadCount > 0 && (
                        <span className="absolute right-0.5 top-0.5 grid size-3.5 place-items-center rounded-full bg-rose-500 text-[8.5px] font-bold text-white ring-2 ring-white dark:ring-[#0d1728]">
                          {unreadCount}
                        </span>
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" sideOffset={12} className={tooltipPanelClass}>
                    Notifications
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Saved labels and watchlist"
                      onClick={() => onNavigate('/my-boldfi?tab=opportunities')}
                      className={dockIconButton}
                    >
                      <Tag className="size-[15.5px]" />
                      {savedCount > 0 && (
                        <span className="absolute right-0.5 top-0.5 grid size-3.5 place-items-center rounded-full bg-primary text-[8.5px] font-bold text-white ring-2 ring-white dark:ring-[#0d1728]">
                          {savedCount}
                        </span>
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" sideOffset={12} className={tooltipPanelClass}>
                    Labels &amp; Saved
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="BoldFi AI Assistant"
                      onClick={onOpenAssistant}
                      className={cn(
                        dockIconButton,
                        'border border-primary/20 bg-gradient-to-br from-white/90 via-primary/[0.08] to-cyan-400/[0.16] text-primary shadow-[0_4px_12px_-6px_rgba(0,82,255,0.4)] hover:border-primary/40 hover:text-primary',
                      )}
                    >
                      <Sparkles className="size-[15.5px]" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" sideOffset={12} className={tooltipPanelClass}>
                    BoldFi AI Assistant
                  </TooltipContent>
                </Tooltip>

                <span className="mx-0.5 hidden h-4 w-px bg-foreground/10 sm:block" aria-hidden="true" />

                {SECONDARY_LINKS.map(item => {
                  const Icon = item.icon;
                  const active = isNavActive(item.id);
                  return (
                    <Tooltip key={item.id}>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={item.title}
                          onClick={() => onNavigate(item.path)}
                          className={cn(
                            dockIconButton,
                            'hidden sm:flex',
                            active && 'bg-primary/12 text-primary hover:bg-primary/16 hover:text-primary',
                          )}
                        >
                          <Icon className="size-[15.5px]" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" sideOffset={12} className={tooltipPanelClass}>
                        {item.title}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>

              <Separator orientation="vertical" className="mx-0.5 hidden h-6 opacity-45 sm:block" />

              {/* Single Institutional User Account Menu / Sign In */}
              {!isAuthenticated ? (
                <Button
                  size="sm"
                  onClick={() => onOpenLogin?.()}
                  className="h-9 rounded-full bg-[linear-gradient(135deg,#0052ff_0%,#1b6dff_55%,#0094ff_100%)] px-4 text-xs font-semibold text-white shadow-[0_8px_18px_-8px_rgba(0,82,255,0.6)] hover:opacity-95"
                >
                  Sign In
                </Button>
              ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="group h-9 gap-2 rounded-full border border-white/85 bg-white/65 py-0.5 pl-0.5 pr-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_14px_-8px_rgba(15,23,42,0.18)] backdrop-blur-xl transition-[border-color,background-color] duration-150 hover:border-primary/35 hover:bg-white/95 data-[state=open]:border-primary/35 data-[state=open]:bg-white dark:border-white/[0.12] dark:bg-white/[0.06] dark:shadow-none dark:hover:bg-white/[0.12]"
                  >
                    <div className="relative shrink-0">
                      <Avatar className="size-8 border-2 border-white shadow-[0_2px_8px_-2px_rgba(15,23,42,0.28)] ring-1 ring-primary/15 dark:border-white/20">
                        {avatarSrc && (
                          <AvatarImage
                            src={avatarSrc}
                            alt={currentUser.name}
                            className="object-cover object-top"
                          />
                        )}
                        <AvatarFallback className="bg-primary/10 text-[11px] font-semibold text-primary">
                          {currentUser.initials}
                        </AvatarFallback>
                      </Avatar>
                      <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-[#0d1728]" />
                    </div>

                    <span className="hidden min-w-0 text-left xl:block">
                      <span className="block truncate text-[12px] font-semibold leading-tight text-foreground">
                        {currentUser.name}
                      </span>
                      <span className="block truncate text-[10px] leading-tight text-muted-foreground">
                        {currentUser.institution}
                      </span>
                    </span>

                    <ChevronDown className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-180" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  sideOffset={14}
                  className="w-72 overflow-hidden rounded-2xl border border-white/85 bg-white/94 p-2 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.34),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl dark:border-white/[0.12] dark:bg-[#0d1728]/95"
                >
                  <DropdownMenuLabel className="rounded-xl border border-white/80 bg-gradient-to-br from-primary/[0.06] via-white/75 to-cyan-400/[0.06] p-3 font-normal dark:border-white/[0.08] dark:from-primary/[0.14] dark:via-white/[0.04] dark:to-transparent">
                    <div className="flex items-center gap-3">
                      <div className="relative shrink-0">
                        <Avatar className="size-11 border-2 border-white shadow-[0_6px_18px_-6px_rgba(15,23,42,0.32)] ring-1 ring-primary/15 dark:border-white/20">
                          {avatarSrc && (
                            <AvatarImage
                              src={avatarSrc}
                              alt={currentUser.name}
                              className="object-cover object-top"
                            />
                          )}
                          <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                            {currentUser.initials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-[#0d1728]" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {currentUser.name}
                          </p>
                          {currentUser.verified && (
                            <BadgeCheck className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                          )}
                        </div>
                        <p className="truncate text-[11px] text-muted-foreground">{currentUser.title}</p>
                        <div className="mt-1 inline-flex items-center gap-1 rounded-full border border-primary/15 bg-primary/[0.06] px-2 py-0.5 text-[10px] font-medium text-primary">
                          <Building2 className="size-2.5" aria-hidden="true" />
                          <span className="truncate">{currentUser.institution}</span>
                        </div>
                      </div>
                    </div>
                  </DropdownMenuLabel>

                  <div className="px-0.5 py-1.5">
                    <DropdownMenuItem
                      onSelect={() => onNavigate('/my-boldfi')}
                      className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium focus:bg-primary/[0.07]"
                    >
                      <BriefcaseBusiness className="size-4 text-muted-foreground" />
                      My Workspace Overview
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => onNavigate('/trade')}
                      className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium focus:bg-primary/[0.07]"
                    >
                      <CandlestickChart className="size-4 text-muted-foreground" />
                      Tokenised DRR Trading Desk
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => onNavigate('/otc')}
                      className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium focus:bg-primary/[0.07]"
                    >
                      <ArrowLeftRight className="size-4 text-muted-foreground" />
                      Factoring &amp; OTC Desk
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => onNavigate('/wallet')}
                      className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium focus:bg-primary/[0.07]"
                    >
                      <Wallet className="size-4 text-muted-foreground" />
                      Wallet &amp; Payments
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => onNavigate('/support')}
                      className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium focus:bg-primary/[0.07]"
                    >
                      <CircleHelp className="size-4 text-muted-foreground" />
                      Help &amp; support
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => onNavigate('/about')}
                      className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium focus:bg-primary/[0.07]"
                    >
                      <Info className="size-4 text-muted-foreground" />
                      About &amp; contact us
                    </DropdownMenuItem>
                  </div>

                  <DropdownMenuSeparator className="opacity-60" />

                  <div className="px-0.5 pt-1">
                    {onOpenLogin && (
                      <DropdownMenuItem
                        onSelect={() => onOpenLogin()}
                        className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium focus:bg-primary/[0.07]"
                      >
                        <ShieldCheck className="size-4 text-primary" />
                        Re-authenticate / Switch
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() => {
                        if (onSignOut) {
                          onSignOut();
                        } else {
                          toast.info('Session remains active for marketplace review.');
                        }
                      }}
                      className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium"
                    >
                      <LogOut className="size-4" />
                      Sign out
                    </DropdownMenuItem>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
              )}

              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Toggle module index"
                onClick={() => setMobileOpen(v => !v)}
                className={cn(actionCircleButton, 'lg:hidden')}
              >
                {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              </Button>
            </div>
          </div>
        </TooltipProvider>
      </motion.header>

      {/* Detached rounded mobile/tablet module index panel */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-[1440px] rounded-2xl border border-white/85 bg-white/95 p-3 shadow-[0_24px_56px_-20px_rgba(15,23,42,0.34)] backdrop-blur-2xl lg:hidden dark:border-white/[0.12] dark:bg-[#0d1728]/95">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {[...NAV_LINKS, ...SECONDARY_LINKS].map(link => {
              const Icon = link.icon;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => {
                    onNavigate(link.path);
                    setMobileOpen(false);
                  }}
                  className={cn(
                    'flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors',
                    isNavActive(link.id)
                      ? 'border-primary/30 bg-primary/10 text-primary'
                      : 'border-border/60 bg-background/80 text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span className="truncate">{link.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
