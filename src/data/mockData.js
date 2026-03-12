export const OBJECTIVES = [
  {
    id: 'activation',
    label: 'Activation',
    description: 'Get customers to enable a new feature for the first time.',
    icon: 'rocket',
    color: 'emerald',
  },
  {
    id: 'adoption',
    label: 'Adoption',
    description: 'Increase usage of an existing feature among current users.',
    icon: 'trending-up',
    color: 'blue',
  },
  {
    id: 'upsell',
    label: 'Upsell',
    description: 'Upgrade customers to a higher tier or premium plan.',
    icon: 'arrow-up-circle',
    color: 'purple',
  },
  {
    id: 'cross-sell',
    label: 'Cross-sell',
    description: 'Sell a complementary feature to existing customers.',
    icon: 'git-branch',
    color: 'amber',
  },
];

export const PRODUCTS = [
  'Ramp Travel',
  'Ramp Bill Pay',
  'Ramp Procurement',
  'Ramp Intelligence',
  'Ramp Flex',
  'Ramp Corporate Card',
  'Ramp Reimbursements',
  'Ramp Accounting Automation',
];

export const AUDIENCES = [
  'All Users',
  'Enterprise',
  'Mid-Market',
  'SMB',
  'New Users',
  'Trial Users',
  'Admins Only',
  'Finance Teams',
];

export const ROLE_TYPES = [
  'Admin',
  'Finance Manager',
  'Accountant',
  'Controller',
  'CFO',
  'VP Finance',
  'AP Clerk',
  'Procurement Manager',
  'IT Admin',
  'Employee (Cardholder)',
];

export const COMPANY_SIZES = [
  '1–50 employees',
  '51–200 employees',
  '201–500 employees',
  '501–1,000 employees',
  '1,000+ employees',
];

export const REVENUE_RANGES = [
  'Under $10M',
  '$10M–$50M',
  '$50M–$250M',
  '$250M–$1B',
  '$1B+',
];

export const INDUSTRIES = [
  'Technology',
  'Financial Services',
  'Healthcare',
  'Retail / E-commerce',
  'Manufacturing',
  'Professional Services',
  'Real Estate',
  'Education',
  'Nonprofit',
  'Media & Entertainment',
  'Construction',
  'Transportation & Logistics',
];

export const RAMP_METRICS = [
  { id: 'monthly-spend', label: 'Monthly card spend', unit: '$', options: ['> $10K', '> $50K', '> $100K', '> $500K', '> $1M'] },
  { id: 'card-utilization', label: 'Card utilization rate', unit: '%', options: ['> 25%', '> 50%', '> 75%', '> 90%'] },
  { id: 'active-cards', label: 'Active cards issued', unit: '#', options: ['> 5', '> 20', '> 50', '> 100', '> 500'] },
  { id: 'reimbursements-volume', label: 'Monthly reimbursements', unit: '#', options: ['> 10', '> 50', '> 100', '> 500'] },
  { id: 'bill-pay-volume', label: 'Monthly bills paid', unit: '#', options: ['> 5', '> 20', '> 50', '> 200'] },
  { id: 'days-since-signup', label: 'Account age', unit: 'days', options: ['< 30 days', '30–90 days', '90–180 days', '180+ days', '1 year+'] },
];

export const SEGMENTS = [
  'All accounts',
  'High-growth accounts',
  'Enterprise tier',
  'Mid-market tier',
  'SMB tier',
  'At-risk accounts',
  'Recently onboarded (< 60 days)',
  'Power users',
  'Low engagement',
  'Upsell candidates',
  'Travel-eligible',
  'Bill Pay not activated',
  'Procurement not activated',
];

export const STATUSES = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-600' },
  'in-review': { label: 'In Review', color: 'bg-blue-50 text-blue-700' },
  'assets-needed': { label: 'Assets Needed', color: 'bg-amber-50 text-amber-700' },
  approved: { label: 'Approved', color: 'bg-emerald-50 text-emerald-700' },
  live: { label: 'Live', color: 'bg-purple-50 text-purple-700' },
  completed: { label: 'Completed', color: 'bg-slate-100 text-slate-600' },
};

export const WORKFLOW_STAGES = [
  { key: 'intake', label: 'Intake Submitted', owner: 'PMM' },
  { key: 'copy', label: 'Copy & Placement', owner: 'Campaign Manager' },
  { key: 'assets', label: 'Assets Created', owner: 'Brand' },
  { key: 'approval', label: 'Approved', owner: 'PMM / Creative Group' },
  { key: 'live', label: 'Live & Tracking', owner: 'Metrics' },
];

export const PLACEMENTS = {
  global: [
    {
      id: 'login-billboard',
      name: 'Login Billboard',
      description: 'Full-width promotional image displayed on the login screen before authentication.',
      reach: '~45K impressions/week',
      icon: 'monitor',
    },
    {
      id: 'homepage-rec',
      name: 'Homepage Rec',
      description: 'Card placement in the homepage recommendations feed. High visibility for active users.',
      reach: '~32K impressions/week',
      icon: 'layout-dashboard',
    },
    {
      id: 'upsell-modal',
      name: 'Upsell Modal',
      description: 'Modal dialog triggered contextually by user actions. Strong conversion driver.',
      reach: '~12K impressions/week',
      icon: 'square-stack',
    },
    {
      id: 'fullscreen-takeover',
      name: 'Full Screen Takeover',
      description: 'Full-screen overlay shown once per user. Maximum impact, use sparingly.',
      reach: '~8K impressions/week',
      icon: 'maximize',
    },
    {
      id: 'nav-chip',
      name: 'Nav Chip',
      description: 'Small notification badge in the left navigation. Subtle but persistent.',
      reach: '~50K impressions/week',
      icon: 'badge',
    },
  ],
  contextual: [
    {
      id: 'in-table-upsell',
      name: 'In-Table Upsell',
      description: 'Inline promotional row inserted within data tables. Contextually relevant.',
      reach: '~18K impressions/week',
      icon: 'table',
    },
    {
      id: 'action-bar',
      name: 'Action Bar',
      description: 'Persistent banner above action areas. Good for feature awareness.',
      reach: '~22K impressions/week',
      icon: 'panel-top',
    },
  ],
  email: [
    {
      id: 'feature-digest',
      name: 'Feature Digest Email',
      description: 'Inclusion in the weekly feature digest email sent to all active users.',
      reach: '~28K recipients/send',
      icon: 'mail',
    },
    {
      id: 'am-outreach',
      name: 'AM Outreach',
      description: 'Personalized email from account managers to targeted accounts.',
      reach: '~2K recipients/send',
      icon: 'user-round',
    },
  ],
};

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}

export const MOCK_CAMPAIGNS = [
  {
    id: 'camp-1',
    name: 'Ramp Travel Launch',
    product: 'Ramp Travel',
    valueProp: 'Book and manage business travel directly in Ramp. Save up to 4% on every trip with negotiated rates and automatic policy enforcement.',
    cta: 'Try Ramp Travel',
    audiences: ['All Users', 'Admins Only'],
    launchDate: daysFromNow(5),
    status: 'live',
    workflowStage: 4,
    owner: 'Sarah Chen',
    createdAt: daysAgo(21),
    placements: ['login-billboard', 'homepage-rec', 'feature-digest', 'nav-chip'],
    comments: [
      { author: 'Sarah Chen', text: 'Submitting intake for Travel launch. Need this live by next Tuesday.', timestamp: daysAgo(21) },
      { author: 'Mike Torres', text: 'Copy finalized. Recommending login billboard + homepage rec for maximum reach.', timestamp: daysAgo(18) },
      { author: 'Ava Patel', text: 'Assets uploaded for all placements. Please review.', timestamp: daysAgo(14) },
      { author: 'Sarah Chen', text: 'Approved! Looks great. Let\'s go live.', timestamp: daysAgo(10) },
    ],
    metrics: {
      impressions: 142800,
      clicks: 8540,
      ctr: 5.98,
      conversions: 1230,
      daily: Array.from({ length: 14 }, (_, i) => ({
        date: daysAgo(13 - i),
        impressions: 8000 + Math.floor(Math.random() * 4000),
        clicks: 400 + Math.floor(Math.random() * 300),
      })),
    },
  },
  {
    id: 'camp-2',
    name: 'Bill Pay v2 Upgrade',
    product: 'Ramp Bill Pay',
    valueProp: 'Automated bill payments with 3-way matching. Reduce AP processing time by 80% with intelligent approvals.',
    cta: 'Upgrade Bill Pay',
    audiences: ['Enterprise', 'Mid-Market'],
    launchDate: daysFromNow(12),
    status: 'assets-needed',
    workflowStage: 2,
    owner: 'Jordan Lee',
    createdAt: daysAgo(8),
    placements: ['upsell-modal', 'in-table-upsell', 'am-outreach'],
    comments: [
      { author: 'Jordan Lee', text: 'Targeting enterprise and mid-market for Bill Pay v2 upgrade.', timestamp: daysAgo(8) },
      { author: 'Mike Torres', text: 'Placements set. Upsell modal will trigger when users visit the payments page.', timestamp: daysAgo(5) },
    ],
    metrics: null,
  },
  {
    id: 'camp-3',
    name: 'Procurement Awareness',
    product: 'Ramp Procurement',
    valueProp: 'Centralize purchase requests and vendor management. Full visibility into spend before it happens.',
    cta: 'Explore Procurement',
    audiences: ['Admins Only', 'Finance Teams'],
    launchDate: daysFromNow(20),
    status: 'in-review',
    workflowStage: 1,
    owner: 'Sarah Chen',
    createdAt: daysAgo(3),
    placements: ['homepage-rec', 'action-bar'],
    comments: [
      { author: 'Sarah Chen', text: 'Need to get procurement in front of finance teams. Suggesting contextual placements.', timestamp: daysAgo(3) },
    ],
    metrics: null,
  },
  {
    id: 'camp-4',
    name: 'Intelligence Q1 Push',
    product: 'Ramp Intelligence',
    valueProp: 'AI-powered spend insights that surface savings opportunities automatically. Average customer saves $120K/year.',
    cta: 'See Your Insights',
    audiences: ['All Users'],
    launchDate: daysAgo(30),
    status: 'completed',
    workflowStage: 4,
    owner: 'Jordan Lee',
    createdAt: daysAgo(60),
    placements: ['login-billboard', 'fullscreen-takeover', 'feature-digest'],
    comments: [
      { author: 'Jordan Lee', text: 'Q1 Intelligence push completed. Strong conversion numbers.', timestamp: daysAgo(30) },
    ],
    metrics: {
      impressions: 298000,
      clicks: 19200,
      ctr: 6.44,
      conversions: 3400,
      daily: Array.from({ length: 30 }, (_, i) => ({
        date: daysAgo(59 - i),
        impressions: 8000 + Math.floor(Math.random() * 5000),
        clicks: 500 + Math.floor(Math.random() * 400),
      })),
    },
  },
  {
    id: 'camp-5',
    name: 'Flex Card Promo',
    product: 'Ramp Flex',
    valueProp: 'Extend payment terms by up to 30 days with Ramp Flex. Improve cash flow without traditional financing.',
    cta: 'Enable Flex',
    audiences: ['SMB', 'New Users'],
    launchDate: daysFromNow(8),
    status: 'approved',
    workflowStage: 3,
    owner: 'Ava Patel',
    createdAt: daysAgo(15),
    placements: ['homepage-rec', 'nav-chip', 'am-outreach', 'action-bar'],
    comments: [
      { author: 'Ava Patel', text: 'Flex card promo targeting SMB and new users.', timestamp: daysAgo(15) },
      { author: 'Mike Torres', text: 'Placements confirmed. Homepage + nav chip for visibility, AM outreach for conversion.', timestamp: daysAgo(12) },
      { author: 'Ava Patel', text: 'Brand assets look perfect. Approved to launch.', timestamp: daysAgo(6) },
    ],
    metrics: null,
  },
  {
    id: 'camp-6',
    name: 'Accounting Automation Rollout',
    product: 'Ramp Accounting Automation',
    valueProp: 'Close your books 5x faster. Automated categorization, reconciliation, and month-end close powered by AI.',
    cta: 'Automate Your Close',
    audiences: ['Finance Teams', 'Admins Only'],
    launchDate: daysFromNow(3),
    status: 'live',
    workflowStage: 4,
    owner: 'Sarah Chen',
    createdAt: daysAgo(28),
    placements: ['homepage-rec', 'in-table-upsell', 'feature-digest', 'am-outreach'],
    comments: [
      { author: 'Sarah Chen', text: 'Targeting finance teams for accounting automation push.', timestamp: daysAgo(28) },
      { author: 'Mike Torres', text: 'In-table upsell will show in the transactions table. AM outreach for enterprise.', timestamp: daysAgo(24) },
      { author: 'Ava Patel', text: 'All assets ready.', timestamp: daysAgo(18) },
      { author: 'Sarah Chen', text: 'Approved and live.', timestamp: daysAgo(10) },
    ],
    metrics: {
      impressions: 89400,
      clicks: 4120,
      ctr: 4.61,
      conversions: 580,
      daily: Array.from({ length: 10 }, (_, i) => ({
        date: daysAgo(9 - i),
        impressions: 7000 + Math.floor(Math.random() * 3000),
        clicks: 300 + Math.floor(Math.random() * 200),
      })),
    },
  },
  {
    id: 'camp-7',
    name: 'Corporate Card Spend Limits',
    product: 'Ramp Corporate Card',
    valueProp: 'Set real-time spend limits per card, team, or category. Control spend before it happens — not after.',
    cta: 'Set Limits Now',
    audiences: ['Admins Only', 'Finance Teams'],
    launchDate: daysFromNow(18),
    status: 'draft',
    workflowStage: 0,
    owner: 'Jordan Lee',
    createdAt: daysAgo(1),
    placements: [],
    comments: [],
    metrics: null,
  },
  {
    id: 'camp-8',
    name: 'Reimbursements Mobile Push',
    product: 'Ramp Reimbursements',
    valueProp: 'Submit reimbursements from your phone in under 30 seconds. Snap a receipt, get paid — no more expense reports.',
    cta: 'Try Mobile Reimbursements',
    audiences: ['All Users', 'New Users'],
    launchDate: daysFromNow(10),
    status: 'in-review',
    workflowStage: 1,
    owner: 'Ava Patel',
    createdAt: daysAgo(5),
    placements: ['nav-chip', 'homepage-rec', 'feature-digest'],
    comments: [
      { author: 'Ava Patel', text: 'Pushing mobile reimbursements to all users. High-visibility placements.', timestamp: daysAgo(5) },
    ],
    metrics: null,
  },
  // A/B Test: Flex Card — two variants sharing a test group
  {
    id: 'camp-9a',
    name: 'Flex Extend — Cost Savings',
    product: 'Ramp Flex',
    valueProp: 'Extend payment terms by 30 days and keep $2.4M more in your operating account. No fees, no interest — just better cash flow.',
    cta: 'Extend Your Terms',
    audiences: ['Mid-Market', 'Enterprise'],
    launchDate: daysAgo(12),
    status: 'live',
    workflowStage: 4,
    owner: 'Jordan Lee',
    createdAt: daysAgo(25),
    placements: ['homepage-rec', 'upsell-modal', 'am-outreach'],
    testGroup: 'test-flex-extend',
    testVariant: 'A',
    comments: [
      { author: 'Jordan Lee', text: 'Variant A: leading with cost savings angle for mid-market and enterprise.', timestamp: daysAgo(25) },
      { author: 'Mike Torres', text: 'Upsell modal triggers when users view payment schedules.', timestamp: daysAgo(20) },
    ],
    metrics: {
      impressions: 67200,
      clicks: 3890,
      ctr: 5.79,
      conversions: 412,
      daily: Array.from({ length: 12 }, (_, i) => ({
        date: daysAgo(11 - i),
        impressions: 4500 + Math.floor(Math.random() * 2500),
        clicks: 250 + Math.floor(Math.random() * 200),
      })),
    },
  },
  {
    id: 'camp-9b',
    name: 'Flex Extend — Speed Angle',
    product: 'Ramp Flex',
    valueProp: 'Turn 30-day payment terms into 60. Set up Flex in under 2 minutes — no credit check, no paperwork.',
    cta: 'Get Flex Now',
    audiences: ['Mid-Market', 'Enterprise'],
    launchDate: daysAgo(12),
    status: 'live',
    workflowStage: 4,
    owner: 'Jordan Lee',
    createdAt: daysAgo(25),
    placements: ['homepage-rec', 'fullscreen-takeover', 'feature-digest'],
    testGroup: 'test-flex-extend',
    testVariant: 'B',
    parentCampaignId: 'camp-9a',
    comments: [
      { author: 'Jordan Lee', text: 'Variant B: speed and simplicity angle with fullscreen takeover for impact.', timestamp: daysAgo(25) },
    ],
    metrics: {
      impressions: 71500,
      clicks: 5010,
      ctr: 7.01,
      conversions: 389,
      daily: Array.from({ length: 12 }, (_, i) => ({
        date: daysAgo(11 - i),
        impressions: 5000 + Math.floor(Math.random() * 2500),
        clicks: 350 + Math.floor(Math.random() * 200),
      })),
    },
  },
];
