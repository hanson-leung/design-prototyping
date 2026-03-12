import React, { useState, useEffect, useRef, forwardRef } from 'react';
import { cn } from '../../lib/utils';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import * as SeparatorPrimitive from '@radix-ui/react-separator';
import {
  Clock, Users, FileText, X, ChevronDown, Phone,
  ArrowRight, TrendingUp, AlertCircle,
  Shield, Zap, BarChart3, Receipt,
  Lock, DollarSign, CheckCircle, Sparkles,
  Home, CreditCard, FileStack, Building2, PieChart,
  Settings, Search, UserCircle, Bell, Plus, FileCheck,
  CalendarClock, ShieldOff, ChevronRight, ArrowUpRight
} from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════════════════
   shadcn/ui primitives (inlined)
   ═══════════════════════════════════════════════════════════════════════════ */

const Button = forwardRef(({ className, variant = 'default', size = 'default', ...props }, ref) => {
  const v = {
    default: 'bg-[#1F1F1F] text-white hover:bg-[#333] shadow-sm',
    brand: 'bg-[#E4F222] text-[#1F1F1F] hover:bg-[#d9e71f] shadow-sm font-semibold',
    secondary: 'bg-[#F4F4F5] text-[#1F1F1F] hover:bg-[#E8E8EA]',
    outline: 'border border-[#E4E4E7] bg-white text-[#1F1F1F] hover:bg-[#FAFAFA]',
    ghost: 'hover:bg-[#F4F4F5] text-[#71717A]',
    link: 'text-[#1F1F1F] underline-offset-4 hover:underline p-0 h-auto',
  };
  const s = {
    default: 'h-9 px-4 text-sm',
    sm: 'h-8 px-3 text-xs',
    lg: 'h-11 px-5 text-sm',
    xl: 'h-12 px-6 text-base',
  };
  return (
    <button ref={ref}
      className={cn('inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F1F1F]/20 disabled:pointer-events-none disabled:opacity-50', v[variant], s[size], className)}
      {...props} />
  );
});

const Card = forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('rounded-xl border border-[#E4E4E7] bg-white', className)} {...props} />
));

const Badge = forwardRef(({ className, variant = 'default', ...props }, ref) => {
  const v = {
    default: 'bg-[#1F1F1F] text-white',
    secondary: 'bg-[#F4F4F5] text-[#3F3F46]',
    outline: 'border border-[#E4E4E7] text-[#3F3F46]',
    destructive: 'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]',
    warning: 'bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A]',
    brand: 'bg-[#E4F222]/15 text-[#5D6212] border border-[#E4F222]/30',
  };
  return (
    <div ref={ref} className={cn('inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium', v[variant], className)} {...props} />
  );
});

const Separator = forwardRef(({ className, orientation = 'horizontal', ...props }, ref) => (
  <SeparatorPrimitive.Root ref={ref} decorative orientation={orientation}
    className={cn('shrink-0 bg-[#E4E4E7]', orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px', className)}
    {...props} />
));

const Accordion = AccordionPrimitive.Root;
const AccordionItem = forwardRef(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item ref={ref} className={cn('border-b border-[#E4E4E7]', className)} {...props} />
));
const AccordionTrigger = forwardRef(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger ref={ref}
      className={cn('flex flex-1 items-center justify-between py-4 text-sm font-medium transition-all hover:text-[#1F1F1F] text-[#3F3F46] [&[data-state=open]>svg]:rotate-180 [&[data-state=open]]:text-[#1F1F1F]', className)}
      {...props}>
      {children}
      <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 text-[#A1A1AA]" />
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
));
const AccordionContent = forwardRef(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content ref={ref}
    className="overflow-hidden text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
    {...props}>
    <div className={cn('pb-4 pt-0', className)}>{children}</div>
  </AccordionPrimitive.Content>
));

/* ═══════════════════════════════════════════════════════════════════════════
   Data
   ═══════════════════════════════════════════════════════════════════════════ */

const trial = {
  daysLeft: 4,
  endDate: 'Feb 22, 2026',
  advisor: { name: 'Jordan Rivera', title: 'Your Ramp Advisor', initials: 'JR' },
};

const usage = [
  { label: 'Purchase requests', value: '12', icon: FileText },
  { label: 'Active workflows', value: '3', icon: Zap },
  { label: 'Vendors managed', value: '8', icon: Building2 },
  { label: 'Spend tracked', value: '$84.2K', icon: DollarSign },
];

const features = [
  { name: 'Automated approval workflows', desc: 'Custom routing rules, parallel approvals, and auto-escalation. Your 3 active workflows will stop processing.', icon: Zap, tag: '3 active' },
  { name: 'AI-powered intake', desc: 'Contract parsing, auto-populated forms, and intelligent field extraction from uploaded documents.', icon: Sparkles, tag: null },
  { name: 'Three-way invoice matching', desc: 'Automated validation of invoices against POs and receipts before payment is issued.', icon: FileCheck, tag: null },
  { name: 'Pricing intelligence', desc: 'Benchmark pricing from thousands of anonymized transactions so you know when you\'re overpaying.', icon: BarChart3, tag: null },
  { name: 'Renewal tracking & alerts', desc: 'Proactive contract monitoring with auto-renewal flags and unused seat detection.', icon: CalendarClock, tag: '2 upcoming' },
  { name: 'Compliance & audit trails', desc: 'Complete intake-to-payment documentation with approval history and timestamps.', icon: Shield, tag: null },
];

const quotes = [
  { text: "We were on the fence during the trial — hadn't done much with it. Within a month of going live, we caught $30K in duplicate invoices we would have just paid.", name: 'Marcus Williams', role: 'Head of Procurement', co: 'Coastal Logistics', stat: '$312K saved in Year 1', initials: 'MW' },
  { text: "The approval workflows alone justified the investment. What used to take our team a week now resolves in hours. It fundamentally changed how we operate.", name: 'Sarah Chen', role: 'VP of Finance', co: 'MedTech Solutions', stat: '97% faster approvals', initials: 'SC' },
  { text: "Honestly, the trial didn't show us the full picture. Once we committed and rolled it out properly, we processed 3x volume with half the team.", name: 'Priya Patel', role: 'COO', co: 'NovaBridge Health', stat: '3x throughput', initials: 'PP' },
];

const faqs = [
  { q: 'What happens when my trial ends?', a: 'Access to all Procurement features will expire. Your data — purchase requests, vendor records, approval history — remains in read-only mode for 30 days. Your Ramp card and expense management features are unaffected.' },
  { q: 'We didn\'t fully evaluate the product. Can we extend?', a: 'Yes. Extensions are easy to arrange. Talk to your Ramp advisor and they\'ll set up additional time for your team to properly evaluate.' },
  { q: 'How does Procurement pricing work?', a: 'Pricing is based on team size and volume. Your Ramp advisor will walk through options tailored to your organization. Most teams see positive ROI within the first month.' },
  { q: 'Will we lose our data and configurations?', a: 'No. Your workflows, vendor records, and history are retained in read-only for 30 days. Upgrade within that window and everything restores instantly.' },
  { q: 'I need to involve other stakeholders.', a: 'Your advisor can join a call with your team. We also provide a custom ROI summary based on your actual usage and spend profile.' },
  { q: 'What about in-flight requests and approvals?', a: 'Pending requests freeze when the trial ends. Approvers won\'t be able to action them through Ramp — you\'ll need to process them through your previous workflow.' },
];

/* ═══════════════════════════════════════════════════════════════════════════
   Ramp Sidebar
   ═══════════════════════════════════════════════════════════════════════════ */

const navGroups = [
  { items: [{ icon: Home, label: 'Home' }, { icon: Search, label: 'Search', shortcut: '⌘K' }] },
  {
    title: 'Spend',
    items: [
      { icon: CreditCard, label: 'Cards' },
      { icon: Receipt, label: 'Transactions' },
      { icon: FileStack, label: 'Reimbursements' },
    ]
  },
  {
    title: 'Payables',
    items: [
      { icon: FileText, label: 'Bill Pay' },
      { icon: Zap, label: 'Procurement', active: true },
    ]
  },
  {
    title: 'Manage',
    items: [
      { icon: Building2, label: 'Vendors' },
      { icon: PieChart, label: 'Reporting' },
      { icon: BarChart3, label: 'Accounting' },
    ]
  },
];

function RampSidebar({ onTrialClick }) {
  return (
    <aside className="w-[240px] h-screen border-r border-[#E4E4E7] bg-white flex flex-col shrink-0">
      {/* Logo */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-[#E4E4E7]">
        <div className="flex items-center gap-2.5">
          <RampLogo />
          <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA]" />
        </div>
        <div className="flex items-center gap-1">
          <button className="w-7 h-7 rounded-lg hover:bg-[#F4F4F5] flex items-center justify-center transition-colors">
            <Bell className="w-4 h-4 text-[#71717A]" />
          </button>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        {navGroups.map((group, gi) => (
          <div key={gi} className={gi > 0 ? 'mt-4' : ''}>
            {group.title && (
              <p className="px-2 mb-1 text-[11px] font-medium text-[#A1A1AA] uppercase tracking-wider">{group.title}</p>
            )}
            {group.items.map((item, ii) => {
              const Icon = item.icon;
              return (
                <div key={ii}
                  className={cn(
                    'flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm cursor-pointer transition-colors',
                    item.active
                      ? 'bg-[#F4F4F5] text-[#1F1F1F] font-medium'
                      : 'text-[#71717A] hover:text-[#3F3F46] hover:bg-[#FAFAFA]'
                  )}>
                  <Icon className="w-4 h-4" />
                  <span className="flex-1">{item.label}</span>
                  {item.shortcut && <span className="text-[10px] text-[#A1A1AA]">{item.shortcut}</span>}
                  {item.active && <Badge variant="warning" className="text-[10px] py-0 px-1.5">{trial.daysLeft}d left</Badge>}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Trial banner */}
      <div className="p-2.5">
        <button
          onClick={onTrialClick}
          className="w-full text-left p-3 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] hover:bg-[#F4F4F5] transition-colors group"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="w-5 h-5 rounded-md bg-[#E4F222] flex items-center justify-center">
              <Clock className="w-3 h-3 text-[#1F1F1F]" />
            </div>
            <span className="text-xs font-semibold text-[#1F1F1F]">Trial ends in {trial.daysLeft} days</span>
          </div>
          <p className="text-[11px] text-[#71717A] leading-relaxed mb-2.5">
            Add Procurement to your plan to keep your workflows running.
          </p>
          <span className="text-xs font-medium text-[#1F1F1F] flex items-center gap-1 group-hover:gap-1.5 transition-all">
            Talk to your advisor
            <ArrowRight className="w-3 h-3" />
          </span>
        </button>
      </div>

      {/* Profile */}
      <div className="h-12 px-3 flex items-center gap-2.5 border-t border-[#E4E4E7]">
        <div className="w-7 h-7 rounded-full bg-[#F4F4F5] flex items-center justify-center text-[10px] font-semibold text-[#3F3F46]">AC</div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-[#1F1F1F] truncate">Acme Corp</p>
        </div>
        <Settings className="w-3.5 h-3.5 text-[#A1A1AA]" />
      </div>
    </aside>
  );
}

function RampLogo() {
  return (
    <svg width="70" height="20" viewBox="0 0 70 20" fill="none">
      <rect width="20" height="20" rx="5" fill="#1F1F1F" />
      <path d="M6.5 14V8.5C6.5 7.12 7.62 6 9 6H11.5C12.33 6 13 6.67 13 7.5C13 8.33 12.33 9 11.5 9H9.5V14H6.5Z" fill="white" />
      <text x="24" y="15" fontFamily="-apple-system, BlinkMacSystemFont, sans-serif" fontSize="14" fontWeight="700" fill="#1F1F1F" letterSpacing="-0.03em">ramp</text>
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Advisor Modal
   ═══════════════════════════════════════════════════════════════════════════ */

function AdvisorModal({ isOpen, onClose }) {
  const [selectedTime, setSelectedTime] = useState(null);
  const [booked, setBooked] = useState(false);
  if (!isOpen) return null;

  const slots = [
    { id: 1, time: 'Today, 2:00 PM', badge: 'Earliest' },
    { id: 2, time: 'Today, 4:30 PM' },
    { id: 3, time: 'Tomorrow, 10:00 AM' },
    { id: 4, time: 'Tomorrow, 1:00 PM' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#1F1F1F]/30 backdrop-blur-[2px]" onClick={onClose} />
      <Card className="relative max-w-[420px] w-full shadow-2xl z-10">
        {!booked ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#1F1F1F]">Talk to your Ramp advisor</h2>
                <p className="text-sm text-[#71717A] mt-0.5">15 min &middot; No commitment</p>
              </div>
              <button onClick={onClose} className="text-[#A1A1AA] hover:text-[#3F3F46] transition-colors -mr-1 -mt-1 p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7]">
              <div className="w-9 h-9 rounded-full bg-[#1F1F1F] flex items-center justify-center text-white text-xs font-semibold">JR</div>
              <div className="flex-1">
                <p className="text-sm font-medium text-[#1F1F1F]">{trial.advisor.name}</p>
                <p className="text-xs text-[#71717A]">{trial.advisor.title}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                <span className="text-[11px] text-[#22C55E] font-medium">Online</span>
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-sm font-medium text-[#1F1F1F] mb-2.5">Select a time</p>
              <div className="space-y-1.5">
                {slots.map(s => (
                  <button key={s.id} onClick={() => setSelectedTime(s.id)}
                    className={cn(
                      'w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-sm transition-all',
                      selectedTime === s.id
                        ? 'border-[#1F1F1F] bg-[#FAFAFA] ring-1 ring-[#1F1F1F]/10'
                        : 'border-[#E4E4E7] hover:border-[#D4D4D8]'
                    )}>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[#1F1F1F]">{s.time}</span>
                      {s.badge && <Badge variant="secondary" className="text-[10px]">{s.badge}</Badge>}
                    </div>
                    <span className="text-xs text-[#A1A1AA]">15 min</span>
                  </button>
                ))}
              </div>
            </div>

            <Button onClick={() => selectedTime && setBooked(true)} disabled={!selectedTime} className="w-full" size="lg">
              Book call
            </Button>
          </div>
        ) : (
          <div className="p-8 text-center">
            <div className="w-11 h-11 rounded-full bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-5 h-5 text-[#16A34A]" />
            </div>
            <h3 className="text-base font-semibold text-[#1F1F1F] mb-1">You're booked</h3>
            <p className="text-sm text-[#71717A]">Call with {trial.advisor.name}</p>
            <p className="text-sm font-semibold text-[#1F1F1F] mt-0.5 mb-4">
              {slots.find(s => s.id === selectedTime)?.time}
            </p>
            <p className="text-xs text-[#A1A1AA] mb-5">Calendar invite sent. Your trial stays active.</p>
            <Button variant="outline" onClick={onClose}>Done</Button>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Full-Screen Takeover
   ═══════════════════════════════════════════════════════════════════════════ */

function Takeover({ onClose, onAdvisor }) {
  const [navSticky, setNavSticky] = useState(false);

  useEffect(() => {
    const el = document.getElementById('takeover-scroll');
    if (!el) return;
    const handler = () => setNavSticky(el.scrollTop > 80);
    el.addEventListener('scroll', handler);
    return () => el.removeEventListener('scroll', handler);
  }, []);

  return (
    <div className="fixed inset-0 z-30 bg-[#FAFAFA] flex flex-col">
      {/* Header */}
      <header className={cn(
        'h-14 px-6 flex items-center justify-between border-b shrink-0 transition-colors',
        navSticky ? 'bg-white border-[#E4E4E7]' : 'bg-[#FAFAFA] border-transparent'
      )}>
        <div className="flex items-center gap-3">
          <RampLogo />
          <Separator orientation="vertical" className="h-4" />
          <span className="text-sm text-[#71717A]">Procurement</span>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="brand" size="sm" onClick={onAdvisor}>
            Talk to your advisor
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-[#E4E4E7]/60 flex items-center justify-center transition-colors">
            <X className="w-4 h-4 text-[#71717A]" />
          </button>
        </div>
      </header>

      {/* Scrollable Content */}
      <div id="takeover-scroll" className="flex-1 overflow-y-auto">
        <div className="max-w-[680px] mx-auto px-6 py-12">

          {/* ── Fold ──────────────────────────────────── */}
          <section className="mb-14">
            <Badge variant="warning" className="mb-4">
              <Clock className="w-3 h-3 mr-1" />
              Trial ends {trial.endDate}
            </Badge>

            <h1 className="text-[28px] md:text-[32px] font-semibold text-[#1F1F1F] tracking-tight leading-[1.2] mb-3">
              Your Procurement trial is ending.
            </h1>
            <p className="text-[15px] text-[#71717A] leading-relaxed max-w-lg mb-8">
              In {trial.daysLeft} days, your team loses access to procurement automation.
              Talk to your Ramp advisor to add Procurement to your plan and keep
              expenses flowing.
            </p>

            <div className="flex items-center gap-3 flex-wrap">
              <Button variant="brand" size="lg" onClick={onAdvisor}>
                Talk to your Ramp advisor
                <ArrowRight className="w-4 h-4" />
              </Button>
              <span className="text-xs text-[#A1A1AA]">15 min &middot; No commitment</span>
            </div>
          </section>

          <Separator className="mb-14" />

          {/* ── Usage ─────────────────────────────────── */}
          <section className="mb-14">
            <SectionLabel>Your procurement usage</SectionLabel>
            <p className="text-sm text-[#71717A] mb-5">Activity from your team during the trial period.</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {usage.map((s, i) => {
                const Icon = s.icon;
                return (
                  <Card key={i} className="p-4">
                    <Icon className="w-4 h-4 text-[#A1A1AA] mb-2.5" />
                    <p className="text-xl font-semibold text-[#1F1F1F] tracking-tight">{s.value}</p>
                    <p className="text-xs text-[#71717A] mt-0.5">{s.label}</p>
                  </Card>
                );
              })}
            </div>
          </section>

          <Separator className="mb-14" />

          {/* ── Features expiring ─────────────────────── */}
          <section className="mb-14">
            <SectionLabel>Features expiring with your trial</SectionLabel>
            <p className="text-sm text-[#71717A] mb-5">
              Upgrade to keep access and keep expenses flowing through Ramp.
            </p>

            <div className="space-y-2">
              {features.map((f, i) => {
                const Icon = f.icon;
                return (
                  <Card key={i} className="px-4 py-3.5">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#F4F4F5] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 text-[#71717A]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-medium text-[#1F1F1F]">{f.name}</span>
                          {f.tag && <Badge variant="secondary" className="text-[10px]">{f.tag}</Badge>}
                        </div>
                        <p className="text-[13px] text-[#71717A] leading-relaxed">{f.desc}</p>
                      </div>
                      <Lock className="w-3.5 h-3.5 text-[#D4D4D8] shrink-0 mt-1.5" />
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Warning callout */}
            <div className="mt-4 p-4 rounded-xl bg-white border border-[#E4E4E7] border-dashed">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-[#D97706] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-[#1F1F1F]">Pending requests will freeze</p>
                  <p className="text-xs text-[#71717A] mt-0.5 leading-relaxed">
                    Open purchase requests and approvals stop processing when the trial ends.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <Button variant="brand" onClick={onAdvisor}>
                Keep access — talk to your advisor
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </section>

          <Separator className="mb-14" />

          {/* ── Social proof ──────────────────────────── */}
          <section className="mb-14">
            <SectionLabel>From teams that made the switch</SectionLabel>
            <p className="text-sm text-[#71717A] mb-5">Procurement leaders who went from trial to full rollout.</p>

            <div className="space-y-3">
              {quotes.map((q, i) => (
                <Card key={i} className="p-5">
                  <p className="text-sm text-[#3F3F46] leading-relaxed mb-4">"{q.text}"</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#F4F4F5] flex items-center justify-center text-[10px] font-semibold text-[#71717A]">{q.initials}</div>
                      <div>
                        <p className="text-sm font-medium text-[#1F1F1F]">{q.name}</p>
                        <p className="text-xs text-[#A1A1AA]">{q.role}, {q.co}</p>
                      </div>
                    </div>
                    <Badge variant="brand" className="hidden sm:inline-flex text-[10px]">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {q.stat}
                    </Badge>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          <Separator className="mb-14" />

          {/* ── FAQ ───────────────────────────────────── */}
          <section className="mb-14">
            <SectionLabel>Frequently asked questions</SectionLabel>

            <Accordion type="single" collapsible className="w-full mt-2">
              {faqs.map((f, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger>{f.q}</AccordionTrigger>
                  <AccordionContent>
                    <p className="text-[#71717A] leading-relaxed">{f.a}</p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          <Separator className="mb-12" />

          {/* ── Bottom CTA ────────────────────────────── */}
          <section className="mb-16 text-center">
            <h2 className="text-lg font-semibold text-[#1F1F1F] mb-2">
              Keep procurement running on Ramp.
            </h2>
            <p className="text-sm text-[#71717A] mb-6 max-w-sm mx-auto">
              Your advisor can walk through pricing, extensions, or custom rollout plans.
            </p>
            <Button variant="brand" size="lg" onClick={onAdvisor}>
              Talk to your Ramp advisor
              <ArrowRight className="w-4 h-4" />
            </Button>
            <div className="flex items-center justify-center gap-4 mt-4 text-[11px] text-[#A1A1AA]">
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />15 min</span>
              <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3" />No commitment</span>
              <span className="flex items-center gap-1"><Shield className="w-3 h-3" />Custom plans</span>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}

function SectionLabel({ children }) {
  return <p className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider mb-1">{children}</p>;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Product Shell (background page)
   ═══════════════════════════════════════════════════════════════════════════ */

function ProductShell({ onTrialClick }) {
  return (
    <div className="flex-1 bg-[#FAFAFA] overflow-y-auto">
      <div className="max-w-4xl px-8 py-8">
        {/* Page header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-[#1F1F1F] tracking-tight">Procurement</h1>
            <p className="text-sm text-[#71717A]">Manage purchase requests, approvals, and vendor spend.</p>
          </div>
          <Button size="sm">
            <Plus className="w-3.5 h-3.5" />
            New request
          </Button>
        </div>

        {/* Trial banner */}
        <div className="mb-6 p-3.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#E4F222] flex items-center justify-center">
              <Clock className="w-4 h-4 text-[#1F1F1F]" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#1F1F1F]">Procurement trial ends in {trial.daysLeft} days</p>
              <p className="text-xs text-[#92400E]">Talk to your Ramp advisor to keep access.</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onTrialClick} className="border-[#FDE68A] hover:bg-[#FEF3C7] shrink-0">
            Learn more <ArrowRight className="w-3 h-3" />
          </Button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Open requests', value: '4' },
            { label: 'Pending approvals', value: '2' },
            { label: 'This month', value: '$12,840' },
          ].map((c, i) => (
            <Card key={i} className="p-4">
              <p className="text-xs text-[#A1A1AA] mb-1">{c.label}</p>
              <p className="text-lg font-semibold text-[#1F1F1F] tracking-tight">{c.value}</p>
            </Card>
          ))}
        </div>

        {/* Table */}
        <Card>
          <div className="px-5 py-3.5 border-b border-[#E4E4E7] flex items-center justify-between">
            <p className="text-sm font-medium text-[#1F1F1F]">Recent requests</p>
            <Button variant="ghost" size="sm" className="text-xs">View all <ChevronRight className="w-3 h-3" /></Button>
          </div>
          <div className="divide-y divide-[#E4E4E7]">
            {[
              { name: 'AWS Reserved Instances', dept: 'Engineering', amount: '$24,000', status: 'Pending', statusColor: 'warning' },
              { name: 'Figma Enterprise', dept: 'Design', amount: '$8,400', status: 'Approved', statusColor: 'brand' },
              { name: 'Salesforce Renewal', dept: 'Sales', amount: '$36,000', status: 'In review', statusColor: 'secondary' },
              { name: 'Notion Team Plan', dept: 'Operations', amount: '$2,880', status: 'Approved', statusColor: 'brand' },
            ].map((r, i) => (
              <div key={i} className="px-5 py-3 flex items-center justify-between hover:bg-[#FAFAFA] transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#F4F4F5] flex items-center justify-center">
                    <FileText className="w-3.5 h-3.5 text-[#71717A]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#1F1F1F]">{r.name}</p>
                    <p className="text-xs text-[#A1A1AA]">{r.dept}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant={r.statusColor} className="text-[10px]">{r.status}</Badge>
                  <p className="text-sm font-medium text-[#1F1F1F] w-20 text-right">{r.amount}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Export
   ═══════════════════════════════════════════════════════════════════════════ */

export default function DowngradeFlow() {
  const [showTakeover, setShowTakeover] = useState(false);
  const [showAdvisor, setShowAdvisor] = useState(false);

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      <RampSidebar onTrialClick={() => setShowTakeover(true)} />
      <ProductShell onTrialClick={() => setShowTakeover(true)} />
      {showTakeover && (
        <Takeover onClose={() => setShowTakeover(false)} onAdvisor={() => setShowAdvisor(true)} />
      )}
      <AdvisorModal isOpen={showAdvisor} onClose={() => setShowAdvisor(false)} />
    </div>
  );
}
