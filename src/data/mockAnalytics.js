export const overallMetrics = {
  totalReach: 82670,
  engagementRate: 7.8,
  conversionRate: 24.2,
  revenueInfluenced: 996700,
  activeCampaigns: 3,
  totalCampaigns: 7,
};

export const timeSeriesData = [
  { date: '2025-11-01', impressions: 1200, conversions: 180, clicks: 300 },
  { date: '2025-11-08', impressions: 2400, conversions: 360, clicks: 580 },
  { date: '2025-11-15', impressions: 3100, conversions: 480, clicks: 720 },
  { date: '2025-11-22', impressions: 3800, conversions: 540, clicks: 850 },
  { date: '2025-11-29', impressions: 4200, conversions: 620, clicks: 920 },
  { date: '2025-12-06', impressions: 4800, conversions: 700, clicks: 1050 },
  { date: '2025-12-13', impressions: 5200, conversions: 780, clicks: 1150 },
  { date: '2025-12-20', impressions: 4600, conversions: 680, clicks: 980 },
  { date: '2025-12-27', impressions: 3900, conversions: 560, clicks: 840 },
  { date: '2026-01-03', impressions: 5800, conversions: 870, clicks: 1280 },
  { date: '2026-01-10', impressions: 7200, conversions: 1080, clicks: 1580 },
  { date: '2026-01-17', impressions: 8400, conversions: 1260, clicks: 1840 },
  { date: '2026-01-24', impressions: 9100, conversions: 1365, clicks: 2000 },
  { date: '2026-01-31', impressions: 9800, conversions: 1470, clicks: 2150 },
  { date: '2026-02-07', impressions: 10200, conversions: 1530, clicks: 2240 },
];

export const productBreakdown = [
  { product: 'Travel', impressions: 24350, conversions: 487, revenue: 243500, campaigns: 1 },
  { product: 'Cards', impressions: 27120, conversions: 346, revenue: 566000, campaigns: 2 },
  { product: 'Bill Pay', impressions: 0, conversions: 0, revenue: 0, campaigns: 1 },
  { product: 'Procurement', impressions: 0, conversions: 0, revenue: 0, campaigns: 1 },
  { product: 'Expenses', impressions: 0, conversions: 0, revenue: 0, campaigns: 1 },
  { product: 'Accounting', impressions: 31200, conversions: 936, revenue: 187200, campaigns: 1 },
];

export const campaignPerformance = [
  { id: 'camp-006', name: 'Accounting Integrations — QuickBooks Users', conversionRate: 33.3, impressions: 31200, status: 'Completed' },
  { id: 'camp-001', name: 'Ramp Travel Upsell — Unmanaged Bookings', conversionRate: 25.0, impressions: 24350, status: 'Live' },
  { id: 'camp-002', name: 'Corporate Card Upgrade — High Spenders', conversionRate: 20.0, impressions: 18720, status: 'Live' },
  { id: 'camp-007', name: 'Virtual Cards — Subscription Management', conversionRate: 16.7, impressions: 8400, status: 'Paused' },
];

export const abTestResults = [
  {
    id: 'ab-001',
    campaignId: 'camp-001',
    campaignName: 'Ramp Travel Upsell — Unmanaged Bookings',
    status: 'Running',
    variantA: { name: 'Professional', ctr: 8.39, conversionRate: 26.17 },
    variantB: { name: 'Urgent', ctr: 7.61, conversionRate: 23.7 },
    confidence: 87,
    winner: 'A',
    sampleSize: 24350,
    targetSample: 30000,
  },
  {
    id: 'ab-002',
    campaignId: 'camp-002',
    campaignName: 'Corporate Card Upgrade — High Spenders',
    status: 'Running',
    variantA: { name: 'Benefits-Led', ctr: 7.5, conversionRate: 20.99 },
    variantB: { name: 'Social Proof', ctr: 6.49, conversionRate: 18.84 },
    confidence: 72,
    winner: 'A',
    sampleSize: 18720,
    targetSample: 25000,
  },
  {
    id: 'ab-003',
    campaignId: 'camp-006',
    campaignName: 'Accounting Integrations — QuickBooks Users',
    status: 'Completed',
    variantA: { name: 'Automation', ctr: 9.5, conversionRate: 35.01 },
    variantB: { name: 'Friendly', ctr: 8.5, conversionRate: 31.43 },
    confidence: 96,
    winner: 'A',
    sampleSize: 31200,
    targetSample: 25000,
  },
];

export const funnelData = [
  { stage: 'Impressions', value: 82670 },
  { stage: 'Clicks', value: 6570 },
  { stage: 'Engagements', value: 3940 },
  { stage: 'Conversions', value: 1769 },
  { stage: 'Retained (30d)', value: 1415 },
];
