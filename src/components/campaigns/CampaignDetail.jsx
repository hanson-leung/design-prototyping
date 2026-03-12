import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { useDevAction } from '../DevMode';
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Monitor,
  LayoutDashboard,
  Layers,
  Maximize,
  Bell,
  Table,
  PanelTop,
  Mail,
  UserRound,
  Eye,
  Sparkles,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Lightbulb,
  TestTube,
  BarChart3,
  Pencil,
  GitBranch,
  LayoutGrid,
  Zap,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useCampaigns } from '../../context/CampaignContext';
import { STATUSES, WORKFLOW_STAGES, PLACEMENTS } from '../../data/mockData';

// Benchmark data
const BENCHMARKS = {
  'camp-1': { ctrPercentile: 72, convPercentile: 85, impressionPercentile: 68, avgCtr: 4.8, avgConvRate: 0.7 },
  'camp-4': { ctrPercentile: 91, convPercentile: 88, impressionPercentile: 95, avgCtr: 4.8, avgConvRate: 0.7 },
  'camp-6': { ctrPercentile: 55, convPercentile: 48, impressionPercentile: 52, avgCtr: 4.8, avgConvRate: 0.7 },
  'camp-9a': { ctrPercentile: 68, convPercentile: 72, impressionPercentile: 45, avgCtr: 4.8, avgConvRate: 0.7 },
  'camp-9b': { ctrPercentile: 88, convPercentile: 65, impressionPercentile: 48, avgCtr: 4.8, avgConvRate: 0.7 },
};

// AI-generated insights per campaign
const INSIGHTS = {
  'camp-1': {
    summary: 'This campaign is performing above average across most metrics, but there\'s room to improve CTR on the Login Billboard placement.',
    recommendations: [
      { type: 'optimize', text: 'Login Billboard CTR is 3.2% vs. 5.1% on Homepage Rec. Consider A/B testing a shorter headline — campaigns with <8 words see 23% higher CTR on this surface.', impact: 'high' },
      { type: 'insight', text: 'Your Nav Chip placement drives 40% of total impressions but only 12% of conversions. Users who interact with it tend to convert 3-5 days later — consider extending your attribution window.', impact: 'medium' },
      { type: 'test', text: 'Campaigns targeting similar audiences saw +18% conversion when adding an In-Table Upsell placement. Want to test adding this surface?', impact: 'high' },
    ],
    suggestedTest: {
      name: 'Add In-Table Upsell Surface',
      description: 'Add contextual In-Table Upsell placement targeting the same audience. Based on similar campaigns, expected +18% lift in conversions.',
      changes: ['Add In-Table Upsell placement', 'Use same creative with contextual framing', 'Run for 7 days with 50/50 traffic split'],
    },
  },
  'camp-4': {
    summary: 'Intelligence Q1 Push was a top-performing campaign — in the 91st percentile for CTR. The Full Screen Takeover was the primary conversion driver.',
    recommendations: [
      { type: 'insight', text: 'Full Screen Takeover accounted for 62% of all conversions despite only 18% of impressions. This surface is highly effective for this product category.', impact: 'high' },
      { type: 'optimize', text: 'Feature Digest Email had a 2.1% click rate, below the 3.4% benchmark. Subject line testing could improve this by an estimated 15-25%.', impact: 'medium' },
      { type: 'insight', text: 'Conversion rate peaked in week 2 and declined 8% by week 4. Consider shorter burst campaigns (2-3 weeks) for future Intelligence promotions.', impact: 'medium' },
    ],
    suggestedTest: null,
  },
  'camp-6': {
    summary: 'Accounting Automation is performing around the median. In-Table Upsell is the standout placement, but AM Outreach is underperforming.',
    recommendations: [
      { type: 'optimize', text: 'AM Outreach emails have a 1.8% reply rate, well below the 3.2% benchmark for personalized outreach. Consider adding customer-specific data points to the email template.', impact: 'high' },
      { type: 'insight', text: 'In-Table Upsell drives 45% of conversions from only 20% of impressions. Finance teams engage most when they see the upsell alongside transaction data.', impact: 'medium' },
      { type: 'test', text: 'Adding a Login Billboard placement could increase top-of-funnel awareness by ~35% based on similar product launches.', impact: 'medium' },
    ],
    suggestedTest: {
      name: 'Add Login Billboard',
      description: 'Add Login Billboard to increase awareness among finance teams who log in daily. Expected +35% impression lift.',
      changes: ['Add Login Billboard placement', 'Reuse existing hero creative', 'Run for 14 days'],
    },
  },
  'camp-9a': {
    summary: 'Variant A (cost savings) is converting better but Variant B (speed) is driving significantly higher CTR. Consider combining the strongest elements.',
    recommendations: [
      { type: 'insight', text: 'Variant A converts 5.9% better despite lower CTR — cost savings messaging resonates more deeply with decision-makers at the conversion stage.', impact: 'high' },
      { type: 'insight', text: 'Upsell Modal on Variant A has a 12.3% click-through rate, nearly 3x the benchmark. The payment schedule trigger context is highly effective.', impact: 'high' },
      { type: 'test', text: 'Combine Variant B\'s headline with Variant A\'s value prop for a potential best-of-both approach.', impact: 'medium' },
    ],
    suggestedTest: {
      name: 'Variant C — Combined Approach',
      description: 'Create a third variant combining B\'s speed-focused headline with A\'s cost-savings body copy. Expected to outperform both.',
      changes: ['Use Variant B headline', 'Use Variant A value proposition', 'Same placements as Variant A', 'Run for 10 days'],
    },
  },
  'camp-9b': {
    summary: 'Variant B (speed angle) is winning on CTR (+21% vs Variant A) but trailing on conversions. The fullscreen takeover is driving high awareness.',
    recommendations: [
      { type: 'optimize', text: 'Fullscreen takeover drives 55% of clicks but only 32% of conversions. Add a stronger CTA or social proof to improve click-to-conversion rate.', impact: 'high' },
      { type: 'insight', text: 'Users who click Variant B convert at 7.8% vs 10.6% for Variant A. The speed angle attracts more browsers but fewer committed buyers.', impact: 'medium' },
    ],
    suggestedTest: null,
  },
};

const ICON_MAP = {
  'login-billboard': Monitor,
  'homepage-rec': LayoutDashboard,
  'upsell-modal': Layers,
  'fullscreen-takeover': Maximize,
  'nav-chip': Bell,
  'in-table-upsell': Table,
  'action-bar': PanelTop,
  'feature-digest': Mail,
  'am-outreach': UserRound,
};

const ALL_PLACEMENTS = [
  ...PLACEMENTS.global,
  ...PLACEMENTS.contextual,
  ...PLACEMENTS.email,
];

export default function CampaignDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { campaigns, advanceStage } = useCampaigns();
  const [activePreviewPlacement, setActivePreviewPlacement] = useState(null);

  const campaign = campaigns.find((c) => c.id === id);

  useDevAction(() => {
    if (campaign && campaign.workflowStage < 4) advanceStage(id);
  });

  if (!campaign) {
    return (
      <div className="animate-fade-in text-center py-20">
        <p className="text-muted-foreground">Campaign not found.</p>
        <button onClick={() => navigate('/campaigns')} className="mt-4 text-sm text-primary hover:underline">
          Back to campaigns
        </button>
      </div>
    );
  }

  const selectedPlacements = ALL_PLACEMENTS.filter((p) =>
    campaign.placements.includes(p.id)
  );

  // Set default preview placement
  if (!activePreviewPlacement && selectedPlacements.length > 0) {
    // Can't call setState during render, so use a ref trick
  }

  const currentPreview = activePreviewPlacement || (selectedPlacements[0]?.id);
  const previewPlacement = ALL_PLACEMENTS.find((p) => p.id === currentPreview);
  const mainEl = document.querySelector('main');

  if (!mainEl) return null;

  return createPortal(
    <div className="animate-fade-in flex h-full absolute inset-0">
      {/* Left panel: scrollable content */}
      <div className="flex-1 overflow-y-auto px-8 py-6 border-r border-border">
        <button
          onClick={() => navigate('/campaigns')}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Campaigns
        </button>

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-xl font-bold tracking-tight">{campaign.name}</h1>
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUSES[campaign.status]?.color}`}>
                {STATUSES[campaign.status]?.label}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {campaign.product} &middot; Launch{' '}
              {new Date(campaign.launchDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => navigate(`/campaigns/new/manual`, { state: { editCampaignId: campaign.id } })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[12px] font-medium text-foreground hover:bg-accent transition-colors"
            >
              <Pencil className="h-3 w-3" />
              Edit
            </button>
            <button
              onClick={() => navigate(`/campaigns/${campaign.id}/fork`)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[12px] font-medium text-foreground hover:bg-accent transition-colors"
            >
              <GitBranch className="h-3 w-3" />
              Fork as Test
            </button>
          </div>
        </div>

        <div className="max-w-2xl space-y-5">
          {/* Workflow Stepper */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              Workflow
            </h2>
            <div className="flex items-start">
              {WORKFLOW_STAGES.map((stage, i) => {
                const isCompleted = i < campaign.workflowStage;
                const isCurrent = i === campaign.workflowStage;
                return (
                  <React.Fragment key={stage.key}>
                    <div className="flex flex-col items-center text-center flex-1">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-bold mb-2 ${
                          isCompleted
                            ? 'bg-emerald-600 text-white'
                            : isCurrent
                            ? 'bg-foreground text-background ring-4 ring-foreground/10'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {isCompleted ? <Check className="h-4 w-4" /> : i + 1}
                      </div>
                      <span className={`text-[11px] font-semibold leading-tight ${isCurrent ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {stage.label}
                      </span>
                      <span className="text-[10px] text-muted-foreground/70 mt-0.5">{stage.owner}</span>
                    </div>
                    {i < WORKFLOW_STAGES.length - 1 && (
                      <div className={`h-px flex-1 mt-4 ${isCompleted ? 'bg-emerald-600' : 'bg-border'}`} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Campaign Info */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              Campaign Details
            </h2>
            <div className="space-y-3">
              <DetailRow label="Value Prop" value={campaign.valueProp} />
              {campaign.cta && <DetailRow label="CTA" value={campaign.cta} />}
              <DetailRow label="Audiences" value={campaign.audiences.join(', ')} />
              <DetailRow
                label="Launch Date"
                value={new Date(campaign.launchDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                mono
              />
            </div>
          </div>

          {/* Placements summary */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              Placements ({selectedPlacements.length})
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {selectedPlacements.map((placement) => {
                const Icon = ICON_MAP[placement.id] || Monitor;
                const hasAsset = campaign.workflowStage >= 2;
                const isActive = currentPreview === placement.id;
                return (
                  <button
                    key={placement.id}
                    onClick={() => setActivePreviewPlacement(placement.id)}
                    className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-all group ${
                      isActive
                        ? 'border-primary/40 bg-primary/5 shadow-sm'
                        : 'border-border hover:border-foreground/30 hover:shadow-sm'
                    }`}
                  >
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isActive ? 'bg-primary/10' : 'bg-muted group-hover:bg-foreground/5'
                    }`}>
                      <Icon className={`h-4 w-4 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold text-foreground">{placement.name}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{placement.reach}</p>
                    </div>
                    {hasAsset ? (
                      <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    ) : (
                      <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] font-semibold text-amber-700">
                        <ImagePlus className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Performance */}
          {campaign.metrics && (() => {
            const bench = BENCHMARKS[campaign.id];
            return (
              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                  Performance
                </h2>

                <div className="grid grid-cols-4 gap-2.5 mb-5">
                  <MetricCard label="Impressions" value={campaign.metrics.impressions.toLocaleString()} delta="+12.3%" up benchmark={bench ? { percentile: bench.impressionPercentile } : null} />
                  <MetricCard label="Clicks" value={campaign.metrics.clicks.toLocaleString()} delta="+8.1%" up />
                  <MetricCard label="CTR" value={`${campaign.metrics.ctr}%`} delta="+0.4%" up benchmark={bench ? { percentile: bench.ctrPercentile } : null} />
                  <MetricCard label="Conversions" value={campaign.metrics.conversions.toLocaleString()} delta="+15.7%" up benchmark={bench ? { percentile: bench.convPercentile } : null} />
                </div>

                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={campaign.metrics.daily}>
                      <defs>
                        <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(153 45% 30%)" stopOpacity={0.15} />
                          <stop offset="95%" stopColor="hsl(153 45% 30%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(37 12% 88%)" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 10, fill: 'hsl(40 6% 45%)' }}
                        tickFormatter={(d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: 'hsl(40 6% 45%)' }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}
                      />
                      <Tooltip
                        contentStyle={{
                          fontSize: 12, borderRadius: 8,
                          border: '1px solid hsl(37 12% 88%)',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        }}
                        labelFormatter={(d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      />
                      <Area type="monotone" dataKey="impressions" stroke="hsl(153 45% 30%)" strokeWidth={2} fill={`url(#grad-${id})`} />
                      <Area type="monotone" dataKey="clicks" stroke="hsl(40 10% 10%)" strokeWidth={1.5} fill="none" strokeDasharray="4 4" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex items-center gap-6 mt-2 justify-center">
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <div className="h-0.5 w-4 rounded bg-[hsl(153_45%_30%)]" />
                    Impressions
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <div className="h-0.5 w-4 rounded border-t-2 border-dashed border-foreground" />
                    Clicks
                  </div>
                </div>

                {/* Per-placement breakdown */}
                <div className="mt-5 pt-4 border-t border-border">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                    By Placement
                  </h3>
                  <div className="h-36">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={selectedPlacements.map((p) => ({
                          name: p.name.length > 14 ? p.name.slice(0, 14) + '...' : p.name,
                          impressions: Math.round(campaign.metrics.impressions * (0.1 + Math.random() * 0.3) / selectedPlacements.length * 2),
                          clicks: Math.round(campaign.metrics.clicks * (0.1 + Math.random() * 0.3) / selectedPlacements.length * 2),
                        }))}
                        barGap={2}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(37 12% 88%)" />
                        <XAxis dataKey="name" tick={{ fontSize: 9, fill: 'hsl(40 6% 45%)' }} tickLine={false} axisLine={false} />
                        <YAxis tick={{ fontSize: 9, fill: 'hsl(40 6% 45%)' }} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v} />
                        <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid hsl(37 12% 88%)' }} formatter={(v) => v.toLocaleString()} />
                        <Bar dataKey="impressions" fill="hsl(153 45% 30%)" radius={[3, 3, 0, 0]} />
                        <Bar dataKey="clicks" fill="hsl(40 10% 10%)" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* A/B Test Comparison */}
                {campaign.testGroup && (() => {
                  const variants = campaigns
                    .filter((c) => c.testGroup === campaign.testGroup)
                    .sort((a, b) => (a.testVariant || 'A').localeCompare(b.testVariant || 'A'));
                  if (variants.length < 2) return null;

                  const variantMetrics = variants.map((v) => {
                    if (v.metrics) return { ...v, mockMetrics: v.metrics };
                    const baseImpressions = campaign.metrics.impressions * (0.6 + Math.random() * 0.5);
                    const baseCtr = campaign.metrics.ctr * (0.7 + Math.random() * 0.6);
                    return {
                      ...v,
                      mockMetrics: {
                        impressions: Math.round(baseImpressions),
                        clicks: Math.round(baseImpressions * baseCtr / 100),
                        ctr: +baseCtr.toFixed(2),
                        conversions: Math.round(baseImpressions * baseCtr / 100 * 0.14),
                      },
                    };
                  });

                  const bestCtr = Math.max(...variantMetrics.map((v) => v.mockMetrics.ctr));
                  const bestConv = Math.max(...variantMetrics.map((v) => v.mockMetrics.conversions));

                  return (
                    <div className="mt-5 pt-4 border-t border-border">
                      <div className="flex items-center gap-2 mb-3">
                        <GitBranch className="h-3.5 w-3.5 text-purple-500" />
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          A/B Test Comparison
                        </h3>
                      </div>
                      <div className="rounded-lg border border-border overflow-hidden">
                        <table className="w-full text-[12px]">
                          <thead>
                            <tr className="bg-muted/30 border-b border-border">
                              <th className="text-left px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Variant</th>
                              <th className="text-right px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Impressions</th>
                              <th className="text-right px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">CTR</th>
                              <th className="text-right px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Conversions</th>
                              <th className="text-right px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {variantMetrics.map((v) => {
                              const isCurrent = v.id === campaign.id;
                              const isBestCtr = v.mockMetrics.ctr === bestCtr;
                              const isBestConv = v.mockMetrics.conversions === bestConv;
                              return (
                                <tr
                                  key={v.id}
                                  className={`border-b border-border last:border-0 ${isCurrent ? 'bg-purple-50/30' : 'hover:bg-accent/30 cursor-pointer'}`}
                                  onClick={() => { if (!isCurrent) navigate(`/campaigns/${v.id}`); }}
                                >
                                  <td className="px-3 py-2.5">
                                    <div className="flex items-center gap-2">
                                      <span className={`inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold ${
                                        isCurrent ? 'bg-purple-200 text-purple-800' : 'bg-muted text-muted-foreground'
                                      }`}>{v.testVariant || 'A'}</span>
                                      <span className={`font-medium ${isCurrent ? 'text-foreground' : 'text-muted-foreground'}`}>
                                        {v.name.length > 25 ? v.name.slice(0, 25) + '…' : v.name}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-3 py-2.5 text-right font-mono text-foreground">
                                    {v.mockMetrics.impressions.toLocaleString()}
                                  </td>
                                  <td className="px-3 py-2.5 text-right">
                                    <span className={`font-mono font-semibold ${isBestCtr ? 'text-emerald-600' : 'text-foreground'}`}>
                                      {v.mockMetrics.ctr}%
                                    </span>
                                    {isBestCtr && variants.length > 1 && (
                                      <span className="ml-1 text-[9px] font-semibold text-emerald-600">BEST</span>
                                    )}
                                  </td>
                                  <td className="px-3 py-2.5 text-right">
                                    <span className={`font-mono font-semibold ${isBestConv ? 'text-emerald-600' : 'text-foreground'}`}>
                                      {v.mockMetrics.conversions.toLocaleString()}
                                    </span>
                                    {isBestConv && variants.length > 1 && (
                                      <span className="ml-1 text-[9px] font-semibold text-emerald-600">BEST</span>
                                    )}
                                  </td>
                                  <td className="px-3 py-2.5 text-right">
                                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUSES[v.status]?.color}`}>
                                      {STATUSES[v.status]?.label}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()}
              </div>
            );
          })()}

          {/* AI Insights */}
          {campaign.metrics && INSIGHTS[campaign.id] && (
            <InsightsPanel insights={INSIGHTS[campaign.id]} benchmark={BENCHMARKS[campaign.id]} />
          )}
        </div>
      </div>

      {/* Right panel: placement preview */}
      <div className="w-[440px] shrink-0 flex flex-col bg-muted/20">
        {/* Placement toggle bar */}
        <div className="px-4 py-3 border-b border-border bg-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Preview</span>
            <span className="text-[10px] text-muted-foreground">{selectedPlacements.length} placements</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selectedPlacements.map((p) => {
              const PlacementIcon = ICON_MAP[p.id] || LayoutGrid;
              const isActive = currentPreview === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setActivePreviewPlacement(p.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-all ${
                    isActive
                      ? 'bg-foreground text-background shadow-sm'
                      : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30'
                  }`}
                >
                  <PlacementIcon className="h-3 w-3" />
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Preview area */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col">
          <div className="flex-1 flex items-start justify-center">
            <div className="w-full max-w-[360px]">
              <DetailPlacementPreview
                placementId={currentPreview}
                campaign={campaign}
              />
            </div>
          </div>

          {/* Placement meta */}
          {previewPlacement && (
            <div className="mt-6 rounded-lg border border-border bg-card p-3">
              <span className="text-[11px] font-semibold text-foreground">{previewPlacement.name}</span>
              <p className="text-[10px] text-muted-foreground mt-1">{previewPlacement.description}</p>
              <p className="text-[10px] font-mono text-primary mt-1">{previewPlacement.reach}</p>
              {campaign.workflowStage >= 2 ? (
                <div className="flex items-center gap-1.5 mt-2">
                  <Check className="h-3 w-3 text-emerald-600" />
                  <span className="text-[10px] font-medium text-emerald-700">Asset ready</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 mt-2">
                  <ImagePlus className="h-3 w-3 text-amber-600" />
                  <span className="text-[10px] font-medium text-amber-700">Asset needed</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    mainEl
  );
}

/* ─── Placement Preview for Detail page ─── */

function DetailPlacementPreview({ placementId, campaign }) {
  if (!campaign || !placementId) return null;
  const shortProp = campaign.valueProp?.length > 100 ? campaign.valueProp.slice(0, 100) + '…' : campaign.valueProp || '';
  const cta = campaign.cta || 'Learn More';
  const name = campaign.name;

  if (placementId === 'homepage-rec') {
    return (
      <div className="space-y-3">
        <div className="rounded-lg border border-border bg-background p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="h-8 w-8 rounded-lg bg-emerald-100 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-emerald-600" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-foreground">Recommended for you</p>
              <p className="text-[9px] text-muted-foreground">Based on your usage</p>
            </div>
          </div>
          <h3 className="text-[13px] font-bold text-foreground mb-1">{name}</h3>
          <p className="text-[11px] text-muted-foreground leading-relaxed mb-3">{shortProp}</p>
          <button className="w-full rounded-md bg-foreground py-2 text-[11px] font-semibold text-background">
            {cta} →
          </button>
        </div>
        <p className="text-[10px] text-muted-foreground text-center">Homepage recommendations feed</p>
      </div>
    );
  }

  if (placementId === 'upsell-modal') {
    return (
      <div className="space-y-3">
        <div className="rounded-lg border border-border bg-background shadow-lg">
          <div className="p-5 text-center">
            <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-3">
              <Zap className="h-5 w-5 text-purple-600" />
            </div>
            <h3 className="text-[14px] font-bold text-foreground mb-1">{name}</h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed mb-4">{shortProp}</p>
            <button className="w-full rounded-md bg-foreground py-2 text-[11px] font-semibold text-background mb-2">
              {cta}
            </button>
            <button className="w-full rounded-md border border-border py-2 text-[11px] font-medium text-muted-foreground">
              Maybe Later
            </button>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground text-center">Contextual upsell modal</p>
      </div>
    );
  }

  if (placementId === 'action-bar') {
    return (
      <div className="space-y-3">
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3">
          <div className="flex items-center gap-3">
            <Sparkles className="h-4 w-4 text-blue-600 shrink-0" />
            <p className="text-[11px] text-blue-800 flex-1">
              <span className="font-semibold">{name}:</span>{' '}
              {campaign.valueProp?.length > 80 ? campaign.valueProp.slice(0, 80) + '…' : campaign.valueProp}
            </p>
            <button className="shrink-0 rounded-md bg-blue-600 px-3 py-1 text-[10px] font-semibold text-white">
              {cta}
            </button>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground text-center">Action bar banner</p>
      </div>
    );
  }

  if (placementId === 'feature-digest' || placementId === 'am-outreach') {
    return (
      <div className="space-y-3">
        <div className="rounded-lg border border-border bg-background p-4">
          <div className="flex items-center gap-2 mb-3 pb-3 border-b border-border">
            <div className="h-6 w-6 rounded bg-foreground flex items-center justify-center">
              <span className="text-[10px] font-bold text-background">R</span>
            </div>
            <span className="text-[11px] font-semibold text-foreground">
              {placementId === 'am-outreach' ? 'Your Account Manager' : 'Ramp'}
            </span>
          </div>
          <p className="text-[12px] font-bold text-foreground mb-1">{name}</p>
          <p className="text-[10px] text-muted-foreground leading-relaxed">{shortProp}</p>
          <div className="mt-3 pt-3 border-t border-border">
            <button className="rounded-md bg-foreground px-4 py-1.5 text-[10px] font-semibold text-background">
              {cta} →
            </button>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground text-center">
          {placementId === 'feature-digest' ? 'Feature digest email' : 'AM outreach email'}
        </p>
      </div>
    );
  }

  if (placementId === 'login-billboard') {
    return (
      <div className="space-y-3">
        <div className="rounded-lg border border-border bg-gradient-to-br from-emerald-50 to-blue-50 p-6 text-center">
          <h3 className="text-[15px] font-bold text-foreground mb-2">{name}</h3>
          <p className="text-[11px] text-muted-foreground leading-relaxed mb-4 max-w-[240px] mx-auto">{shortProp}</p>
          <button className="rounded-md bg-foreground px-6 py-2 text-[11px] font-semibold text-background">
            {cta} →
          </button>
        </div>
        <p className="text-[10px] text-muted-foreground text-center">Login billboard</p>
      </div>
    );
  }

  if (placementId === 'fullscreen-takeover') {
    return (
      <div className="space-y-3">
        <div className="rounded-lg border border-border bg-foreground p-6 text-center">
          <div className="h-8 w-8 rounded-full bg-background/10 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="h-4 w-4 text-background" />
          </div>
          <h3 className="text-[15px] font-bold text-background mb-2">{name}</h3>
          <p className="text-[11px] text-background/70 leading-relaxed mb-4">{shortProp}</p>
          <button className="rounded-md bg-background px-6 py-2 text-[11px] font-semibold text-foreground">
            {cta}
          </button>
          <p className="text-[10px] text-background/40 mt-3">Dismiss</p>
        </div>
        <p className="text-[10px] text-muted-foreground text-center">Full-screen takeover</p>
      </div>
    );
  }

  if (placementId === 'nav-chip') {
    return (
      <div className="space-y-3">
        <div className="rounded-lg border border-border bg-background p-3">
          <div className="space-y-1">
            {['Dashboard', 'Transactions', 'Cards', 'Bill Pay'].map((item) => (
              <div key={item} className="flex items-center gap-2 rounded-md px-3 py-2 text-[12px] text-muted-foreground">
                <div className="h-3.5 w-3.5 rounded bg-muted" />
                {item}
              </div>
            ))}
            <div className="flex items-center gap-2 rounded-md px-3 py-2 text-[12px] text-foreground font-medium bg-accent/50">
              <div className="h-3.5 w-3.5 rounded bg-emerald-200" />
              {campaign.product || 'Feature'}
              <span className="ml-auto inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[9px] font-bold text-white">
                New
              </span>
            </div>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground text-center">Navigation chip</p>
      </div>
    );
  }

  if (placementId === 'in-table-upsell') {
    return (
      <div className="space-y-3">
        <div className="rounded-lg border border-border bg-background overflow-hidden">
          <div className="text-[10px] font-semibold text-muted-foreground px-3 py-2 border-b border-border bg-muted/30">
            Transactions
          </div>
          <div className="divide-y divide-border">
            <div className="px-3 py-2 flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground">AWS Infrastructure</span>
              <span className="text-[10px] font-mono text-foreground">$4,280.00</span>
            </div>
            <div className="px-3 py-2 bg-emerald-50/50 border-l-2 border-emerald-400">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3 w-3 text-emerald-600" />
                <span className="text-[10px] font-semibold text-emerald-700">
                  {campaign.valueProp?.length > 60 ? campaign.valueProp.slice(0, 60) + '…' : campaign.valueProp}
                </span>
              </div>
              <button className="mt-1 text-[9px] font-semibold text-emerald-600 hover:underline">{cta} →</button>
            </div>
            <div className="px-3 py-2 flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground">Google Workspace</span>
              <span className="text-[10px] font-mono text-foreground">$1,890.00</span>
            </div>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground text-center">In-table upsell row</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
      <p className="text-[12px] text-muted-foreground">Preview not available</p>
    </div>
  );
}

/* ─── Insights Panel ─── */

function InsightsPanel({ insights, benchmark }) {
  const [testAccepted, setTestAccepted] = useState(false);

  const impactColors = {
    high: 'bg-red-50 border-red-200 text-red-700',
    medium: 'bg-amber-50 border-amber-200 text-amber-700',
    low: 'bg-blue-50 border-blue-200 text-blue-700',
  };

  const typeIcons = {
    optimize: TrendingUp,
    insight: Lightbulb,
    test: TestTube,
  };

  return (
    <div className="rounded-xl border border-primary/20 bg-primary/[0.03] overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-3 border-b border-primary/10 bg-primary/[0.05]">
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        <h2 className="text-[12px] font-semibold uppercase tracking-wider text-primary">AI Insights</h2>
      </div>

      <div className="p-5 space-y-4">
        <p className="text-[13px] text-foreground leading-relaxed">{insights.summary}</p>

        {benchmark && (
          <div className="rounded-lg bg-card border border-border p-3">
            <div className="flex items-center gap-2 mb-2.5">
              <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                vs. All Campaigns
              </span>
            </div>
            <div className="space-y-2">
              <BenchmarkBar label="CTR" percentile={benchmark.ctrPercentile} />
              <BenchmarkBar label="Conversions" percentile={benchmark.convPercentile} />
              <BenchmarkBar label="Reach" percentile={benchmark.impressionPercentile} />
            </div>
          </div>
        )}

        <div className="space-y-2.5">
          {insights.recommendations.map((rec, i) => {
            const Icon = typeIcons[rec.type] || Lightbulb;
            return (
              <div key={i} className="rounded-lg bg-card border border-border p-3">
                <div className="flex items-start gap-2.5">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted mt-0.5">
                    <Icon className="h-3 w-3 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`inline-flex rounded-full border px-1.5 py-0 text-[9px] font-semibold uppercase ${impactColors[rec.impact]}`}>
                        {rec.impact}
                      </span>
                    </div>
                    <p className="text-[12px] text-foreground leading-relaxed">{rec.text}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {insights.suggestedTest && !testAccepted && (
          <div className="rounded-lg border-2 border-dashed border-primary/30 bg-primary/[0.03] p-4">
            <div className="flex items-center gap-2 mb-2">
              <TestTube className="h-4 w-4 text-primary" />
              <span className="text-[12px] font-bold text-foreground">{insights.suggestedTest.name}</span>
            </div>
            <p className="text-[12px] text-muted-foreground mb-3">{insights.suggestedTest.description}</p>
            <ul className="space-y-1 mb-4">
              {insights.suggestedTest.changes.map((change, i) => (
                <li key={i} className="flex items-center gap-2 text-[11px] text-foreground">
                  <div className="h-1 w-1 rounded-full bg-primary shrink-0" />
                  {change}
                </li>
              ))}
            </ul>
            <button
              onClick={() => setTestAccepted(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-[12px] font-semibold text-background hover:opacity-90 active:scale-[0.98] transition-all w-full justify-center"
            >
              <TestTube className="h-3.5 w-3.5" />
              Accept New Test
            </button>
          </div>
        )}

        {testAccepted && (
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Check className="h-4 w-4 text-emerald-600" />
              <span className="text-[13px] font-semibold text-emerald-700">Test Created</span>
            </div>
            <p className="text-[11px] text-emerald-600">
              A/B test has been queued. You'll be notified when results are ready.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function BenchmarkBar({ label, percentile }) {
  const color = percentile >= 75 ? 'bg-emerald-500' : percentile >= 50 ? 'bg-amber-500' : 'bg-red-400';
  const textColor = percentile >= 75 ? 'text-emerald-700' : percentile >= 50 ? 'text-amber-700' : 'text-red-600';
  return (
    <div className="flex items-center gap-3">
      <span className="text-[10px] font-medium text-muted-foreground w-20 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${percentile}%` }} />
      </div>
      <span className={`text-[10px] font-bold font-mono w-12 text-right ${textColor}`}>
        P{percentile}
      </span>
    </div>
  );
}

function DetailRow({ label, value, mono }) {
  return (
    <div className="flex gap-4 py-2 border-b border-border last:border-0">
      <span className="w-24 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground pt-0.5">{label}</span>
      <span className={`text-[13px] text-foreground ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  );
}

function MetricCard({ label, value, delta, up, benchmark }) {
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <div className="flex items-end gap-2 mt-1">
        <p className="text-xl font-bold font-mono text-foreground">{value}</p>
        {delta && (
          <span className={`text-[10px] font-semibold mb-0.5 ${up ? 'text-emerald-600' : 'text-red-500'}`}>
            {delta}
          </span>
        )}
      </div>
      {benchmark && (
        <div className="flex items-center gap-1.5 mt-1.5">
          <div className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${benchmark.percentile >= 75 ? 'bg-emerald-500' : benchmark.percentile >= 50 ? 'bg-amber-400' : 'bg-red-400'}`}
              style={{ width: `${benchmark.percentile}%` }}
            />
          </div>
          <span className="text-[9px] font-mono text-muted-foreground">P{benchmark.percentile}</span>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
      <span className="text-[11px] text-muted-foreground">{label}</span>
      <span className="text-[12px] font-medium text-foreground">{value}</span>
    </div>
  );
}
