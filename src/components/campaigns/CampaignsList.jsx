import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, ChevronRight, ChevronDown, GitBranch } from 'lucide-react';
import { useCampaigns } from '../../context/CampaignContext';
import { STATUSES } from '../../data/mockData';

const LIVE_STATUSES = ['live'];
const PIPELINE_STATUSES = ['draft', 'in-review', 'assets-needed', 'approved'];

export default function CampaignsList() {
  const { campaigns } = useCampaigns();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const matchSearch = (c) =>
    !search ||
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.product.toLowerCase().includes(search.toLowerCase());

  const live = campaigns.filter((c) => LIVE_STATUSES.includes(c.status) && matchSearch(c));
  const pipeline = campaigns.filter((c) => PIPELINE_STATUSES.includes(c.status) && matchSearch(c));
  const completed = campaigns.filter((c) => c.status === 'completed' && matchSearch(c));

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Campaigns</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {campaigns.length} campaigns &middot; {campaigns.filter((c) => c.status === 'live').length} live
          </p>
        </div>
        <Link
          to="/campaigns/new"
          className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-[13px] font-semibold text-background transition-all hover:opacity-90 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          New Campaign
        </Link>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search campaigns..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-card pl-9 pr-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-ring"
          />
        </div>
      </div>

      {/* Live Campaigns */}
      {live.length > 0 && (
        <CampaignTable
          label="Live"
          count={live.length}
          campaigns={live}
          navigate={navigate}
          className="mb-8"
        />
      )}

      {/* Pipeline / Drafts */}
      {pipeline.length > 0 && (
        <CampaignTable
          label="Pipeline"
          count={pipeline.length}
          campaigns={pipeline}
          navigate={navigate}
          className="mb-8"
          muted
        />
      )}

      {/* Completed */}
      {completed.length > 0 && (
        <CampaignTable
          label="Completed"
          count={completed.length}
          campaigns={completed}
          navigate={navigate}
          muted
        />
      )}

      {live.length === 0 && pipeline.length === 0 && completed.length === 0 && (
        <div className="rounded-xl border border-border bg-card px-5 py-12 text-center text-sm text-muted-foreground">
          No campaigns found.
        </div>
      )}
    </div>
  );
}

function CampaignTable({ label, count, campaigns, navigate, className = '', muted }) {
  // Group campaigns: standalone + test groups (collapsed into single row)
  const grouped = [];
  const seen = new Set();
  campaigns.forEach((c) => {
    if (seen.has(c.id)) return;
    if (c.testGroup) {
      const groupMembers = campaigns.filter((x) => x.testGroup === c.testGroup);
      if (groupMembers.length > 1) {
        groupMembers.forEach((m) => seen.add(m.id));
        const sorted = groupMembers.sort((a, b) => (a.testVariant || 'A').localeCompare(b.testVariant || 'A'));
        grouped.push({ type: 'group', primary: sorted[0], campaigns: sorted });
        return;
      }
    }
    seen.add(c.id);
    grouped.push({ type: 'single', campaign: c });
  });

  return (
    <div className={className}>
      <div className="flex items-center gap-2 mb-3">
        <h2 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</h2>
        <span className="text-[11px] font-mono text-muted-foreground/60">{count}</span>
      </div>
      <div className={`rounded-xl border border-border bg-card overflow-hidden ${muted ? 'opacity-80' : ''}`}>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Campaign</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Performance</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Launch Date</th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {grouped.map((item) => {
              if (item.type === 'single') {
                return <CampaignRow key={item.campaign.id} campaign={item.campaign} navigate={navigate} />;
              }
              return (
                <TestGroupRow
                  key={`group-${item.primary.testGroup}`}
                  primary={item.primary}
                  variants={item.campaigns}
                  navigate={navigate}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TestGroupRow({ primary, variants, navigate }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      {/* Primary row — shows the test group as a single row */}
      <tr
        className="border-b border-border last:border-0 cursor-pointer transition-colors hover:bg-accent/50"
      >
        <td className="px-5 py-3.5">
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
              className="flex items-center justify-center h-5 w-5 rounded hover:bg-accent shrink-0 transition-colors"
            >
              <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${expanded ? '' : '-rotate-90'}`} />
            </button>
            <div className="flex items-center gap-2" onClick={() => navigate(`/campaigns/${primary.id}`)}>
              <span className="text-sm font-semibold text-foreground">{primary.product}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 border border-purple-200 px-2 py-0.5 text-[10px] font-semibold text-purple-700">
                <GitBranch className="h-2.5 w-2.5" />
                {variants.length} variants
              </span>
            </div>
          </div>
        </td>
        <td className="px-5 py-3.5" onClick={() => navigate(`/campaigns/${primary.id}`)}>
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUSES[primary.status]?.color}`}>
            {STATUSES[primary.status]?.label}
          </span>
        </td>
        <td className="px-5 py-3.5" onClick={() => navigate(`/campaigns/${primary.id}`)}>
          {primary.metrics ? (
            <div className="flex items-center gap-3">
              <MiniSparkline data={primary.metrics.daily} />
              <div className="flex flex-col">
                <span className="text-[12px] font-semibold font-mono text-foreground">
                  {primary.metrics.ctr}% CTR
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {(primary.metrics.impressions / 1000).toFixed(1)}K imp
                </span>
              </div>
            </div>
          ) : (
            <span className="text-[11px] text-muted-foreground/60">—</span>
          )}
        </td>
        <td className="px-5 py-3.5" onClick={() => navigate(`/campaigns/${primary.id}`)}>
          <span className="text-sm font-mono text-muted-foreground">
            {new Date(primary.launchDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </td>
        <td className="px-3 py-3.5" onClick={() => navigate(`/campaigns/${primary.id}`)}>
          <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
        </td>
      </tr>

      {/* Expanded variant rows */}
      {expanded && variants.map((c) => (
        <tr
          key={c.id}
          onClick={() => navigate(`/campaigns/${c.id}`)}
          className="border-b border-border last:border-0 cursor-pointer transition-colors hover:bg-accent/50 bg-purple-50/20"
        >
          <td className="px-5 py-3 pl-12">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-purple-100 text-[10px] font-bold text-purple-700 shrink-0">
                {c.testVariant}
              </span>
              <span className="text-[13px] font-medium text-foreground">{c.name}</span>
            </div>
          </td>
          <td className="px-5 py-3">
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUSES[c.status]?.color}`}>
              {STATUSES[c.status]?.label}
            </span>
          </td>
          <td className="px-5 py-3">
            {c.metrics ? (
              <div className="flex items-center gap-3">
                <MiniSparkline data={c.metrics.daily} />
                <div className="flex flex-col">
                  <span className="text-[12px] font-semibold font-mono text-foreground">
                    {c.metrics.ctr}% CTR
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {(c.metrics.impressions / 1000).toFixed(1)}K imp
                  </span>
                </div>
              </div>
            ) : (
              <span className="text-[11px] text-muted-foreground/60">—</span>
            )}
          </td>
          <td className="px-5 py-3">
            <span className="text-sm font-mono text-muted-foreground">
              {new Date(c.launchDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </td>
          <td className="px-3 py-3">
            <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
          </td>
        </tr>
      ))}
    </>
  );
}

function CampaignRow({ campaign, navigate }) {
  return (
    <tr
      onClick={() => navigate(`/campaigns/${campaign.id}`)}
      className="border-b border-border last:border-0 cursor-pointer transition-colors hover:bg-accent/50"
    >
      <td className="px-5 py-3.5">
        <span className="text-sm font-semibold text-foreground">{campaign.name}</span>
      </td>
      <td className="px-5 py-3.5">
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUSES[campaign.status]?.color}`}>
          {STATUSES[campaign.status]?.label}
        </span>
      </td>
      <td className="px-5 py-3.5">
        {campaign.metrics ? (
          <div className="flex items-center gap-3">
            <MiniSparkline data={campaign.metrics.daily} />
            <div className="flex flex-col">
              <span className="text-[12px] font-semibold font-mono text-foreground">
                {campaign.metrics.ctr}% CTR
              </span>
              <span className="text-[10px] text-muted-foreground">
                {(campaign.metrics.impressions / 1000).toFixed(1)}K imp
              </span>
            </div>
          </div>
        ) : (
          <span className="text-[11px] text-muted-foreground/60">—</span>
        )}
      </td>
      <td className="px-5 py-3.5">
        <span className="text-sm font-mono text-muted-foreground">
          {new Date(campaign.launchDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      </td>
      <td className="px-3 py-3.5">
        <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
      </td>
    </tr>
  );
}

function MiniSparkline({ data }) {
  if (!data || data.length === 0) return null;
  const values = data.map((d) => d.impressions);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const w = 64;
  const h = 24;
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  });
  const trend = values[values.length - 1] >= values[0];
  return (
    <svg width={w} height={h} className="shrink-0">
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke={trend ? '#10b981' : '#ef4444'}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
