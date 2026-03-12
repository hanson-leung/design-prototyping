import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useCampaigns } from '../../context/CampaignContext';
import { STATUSES } from '../../data/mockData';

export default function Analytics() {
  const { campaigns } = useCampaigns();

  const withMetrics = campaigns.filter((c) => c.metrics);

  const totals = withMetrics.reduce(
    (acc, c) => ({
      impressions: acc.impressions + c.metrics.impressions,
      clicks: acc.clicks + c.metrics.clicks,
      conversions: acc.conversions + c.metrics.conversions,
    }),
    { impressions: 0, clicks: 0, conversions: 0 }
  );

  const avgCtr = totals.impressions > 0 ? ((totals.clicks / totals.impressions) * 100).toFixed(2) : '0.00';

  // Campaign performance comparison
  const perfData = withMetrics.map((c) => ({
    name: c.name.length > 20 ? c.name.slice(0, 20) + '...' : c.name,
    impressions: c.metrics.impressions,
    clicks: c.metrics.clicks,
    conversions: c.metrics.conversions,
  }));

  // Status distribution
  const statusData = Object.entries(STATUSES).map(([key, { label }]) => ({
    name: label,
    value: campaigns.filter((c) => c.status === key).length,
    key,
  })).filter((d) => d.value > 0);

  const STATUS_COLORS = {
    draft: '#9CA3AF',
    'in-review': '#3B82F6',
    'assets-needed': '#F59E0B',
    approved: '#10B981',
    live: '#8B5CF6',
    completed: '#64748B',
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Aggregate metrics across {withMetrics.length} campaigns with tracking data
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <SummaryCard label="Total Impressions" value={totals.impressions.toLocaleString()} />
        <SummaryCard label="Total Clicks" value={totals.clicks.toLocaleString()} />
        <SummaryCard label="Avg. CTR" value={`${avgCtr}%`} />
        <SummaryCard label="Total Conversions" value={totals.conversions.toLocaleString()} />
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Bar chart */}
        <div className="col-span-2 rounded-xl border border-border bg-card p-5">
          <h2 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-4">
            Campaign Performance
          </h2>
          {perfData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={perfData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(37 12% 88%)" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: 'hsl(40 6% 45%)' }}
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
                      fontSize: 12,
                      borderRadius: 8,
                      border: '1px solid hsl(37 12% 88%)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    }}
                    formatter={(v) => v.toLocaleString()}
                  />
                  <Bar dataKey="impressions" fill="hsl(153 45% 30%)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="clicks" fill="hsl(40 10% 10%)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="conversions" fill="hsl(40 10% 75%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-12">No performance data yet.</p>
          )}
          <div className="flex items-center gap-6 mt-4 justify-center">
            <LegendItem color="hsl(153 45% 30%)" label="Impressions" />
            <LegendItem color="hsl(40 10% 10%)" label="Clicks" />
            <LegendItem color="hsl(40 10% 75%)" label="Conversions" />
          </div>
        </div>

        {/* Pie chart - status distribution */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-4">
            Status Distribution
          </h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.key} fill={STATUS_COLORS[entry.key]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    fontSize: 12,
                    borderRadius: 8,
                    border: '1px solid hsl(37 12% 88%)',
                  }}
                  formatter={(v) => [`${v} campaign${v !== 1 ? 's' : ''}`, '']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {statusData.map((d) => (
              <div key={d.key} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[d.key] }}
                  />
                  <span className="text-[12px] text-muted-foreground">{d.name}</span>
                </div>
                <span className="text-[12px] font-semibold font-mono">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Campaign table */}
      <div className="mt-6 rounded-xl border border-border bg-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Campaign</th>
              <th className="text-right px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Impressions</th>
              <th className="text-right px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Clicks</th>
              <th className="text-right px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">CTR</th>
              <th className="text-right px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Conversions</th>
            </tr>
          </thead>
          <tbody>
            {withMetrics.map((c) => (
              <tr key={c.id} className="border-b border-border last:border-0">
                <td className="px-5 py-3 text-sm font-semibold">{c.name}</td>
                <td className="px-5 py-3 text-sm font-mono text-right text-muted-foreground">{c.metrics.impressions.toLocaleString()}</td>
                <td className="px-5 py-3 text-sm font-mono text-right text-muted-foreground">{c.metrics.clicks.toLocaleString()}</td>
                <td className="px-5 py-3 text-sm font-mono text-right text-muted-foreground">{c.metrics.ctr}%</td>
                <td className="px-5 py-3 text-sm font-mono text-right text-muted-foreground">{c.metrics.conversions.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold font-mono mt-2 text-foreground">{value}</p>
    </div>
  );
}

function LegendItem({ color, label }) {
  return (
    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
      <div className="h-2.5 w-2.5 rounded" style={{ backgroundColor: color }} />
      {label}
    </div>
  );
}
