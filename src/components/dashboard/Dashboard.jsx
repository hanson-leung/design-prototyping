import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Megaphone,
  Eye,
  MousePointerClick,
  TrendingUp,
  DollarSign,
  Plus,
  Calendar,
  Sparkles,
  Rocket,
  FlaskConical,
  CheckCircle2,
  Pencil,
  ClipboardCheck,
  Users,
  Pause,
} from 'lucide-react';
import { campaigns, activityFeed, statusColors } from '../../data/mockCampaigns';
import { overallMetrics } from '../../data/mockAnalytics';
import { format, parseISO } from 'date-fns';

const kpiCards = [
  { label: 'Active Campaigns', value: overallMetrics.activeCampaigns, icon: Megaphone, color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: 'Total Impressions', value: overallMetrics.totalReach.toLocaleString(), icon: Eye, color: 'text-purple-600', bg: 'bg-purple-50' },
  { label: 'Avg CTR', value: `${overallMetrics.engagementRate}%`, icon: MousePointerClick, color: 'text-green-600', bg: 'bg-green-50' },
  { label: 'Conversion Rate', value: `${overallMetrics.conversionRate}%`, icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50' },
  { label: 'Revenue Influenced', value: `$${(overallMetrics.revenueInfluenced / 1000).toFixed(0)}K`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
];

const activityIcons = {
  launch: Rocket,
  test: FlaskConical,
  approval: CheckCircle2,
  edit: Pencil,
  review: ClipboardCheck,
  audience: Users,
  pause: Pause,
  complete: CheckCircle2,
};

export default function Dashboard() {
  const navigate = useNavigate();
  const recentCampaigns = campaigns.slice(0, 5);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Campaign performance overview</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/campaigns/new')}
            className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
          >
            <Plus size={16} /> New Campaign
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-5 gap-4">
        {kpiCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
              <div className={`${bg} ${color} p-2 rounded-lg`}>
                <Icon size={16} />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Recent Campaigns */}
        <div className="col-span-2 bg-white rounded-xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Recent Campaigns</h2>
            <button
              onClick={() => navigate('/campaigns')}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-gray-50">
            {recentCampaigns.map((c) => (
              <div
                key={c.id}
                onClick={() => navigate(`/campaigns/${c.id}`)}
                className="px-5 py-3 flex items-center gap-4 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{c.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{c.product}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[c.status]}`}>
                  {c.status}
                </span>
                <div className="text-right w-20">
                  <p className="text-sm font-medium text-gray-900">{c.impressions.toLocaleString()}</p>
                  <p className="text-xs text-gray-500">impressions</p>
                </div>
                <div className="text-right w-16">
                  <p className="text-sm font-medium text-gray-900">{c.ctr}%</p>
                  <p className="text-xs text-gray-500">CTR</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="font-semibold text-gray-900 mb-3">Quick Actions</h2>
            <div className="space-y-2">
              <button
                onClick={() => navigate('/campaigns/new')}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-700 hover:bg-gray-50 border border-gray-200 transition-colors"
              >
                <Plus size={16} className="text-gray-400" /> New Campaign
              </button>
              <button
                onClick={() => navigate('/calendar')}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-700 hover:bg-gray-50 border border-gray-200 transition-colors"
              >
                <Calendar size={16} className="text-gray-400" /> View Calendar
              </button>
              <button
                onClick={() => navigate('/ai-studio')}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-700 hover:bg-gray-50 border border-gray-200 transition-colors"
              >
                <Sparkles size={16} className="text-gray-400" /> AI Studio
              </button>
            </div>
          </div>

          {/* Activity Feed */}
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Recent Activity</h2>
            </div>
            <div className="px-5 py-3 space-y-4 max-h-80 overflow-y-auto">
              {activityFeed.slice(0, 8).map((item) => {
                const Icon = activityIcons[item.type] || Megaphone;
                return (
                  <div key={item.id} className="flex gap-3">
                    <div className="mt-0.5 text-gray-400">
                      <Icon size={14} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-700">
                        <span className="font-medium">{item.action}</span>
                      </p>
                      <p className="text-xs text-gray-500 truncate">{item.campaign}</p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        {item.user} · {format(parseISO(item.timestamp), 'MMM d, h:mm a')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
