import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Check, Eye, X, Copy, Code2, Upload, Palette, Users,
  Rocket, TrendingUp, ArrowUpCircle, GitBranch, Zap, FastForward, Pencil,
} from 'lucide-react';
import { useCampaigns } from '../../context/CampaignContext';
import { useDevAction } from '../DevMode';
import {
  PRODUCTS,
  OBJECTIVES,
  ROLE_TYPES,
  COMPANY_SIZES,
  REVENUE_RANGES,
  INDUSTRIES,
  RAMP_METRICS,
  SEGMENTS,
  PLACEMENTS,
} from '../../data/mockData';
import PlacementSelector from './PlacementSelector';

const STEPS = ['Ad Details', 'Audience', 'Targeting', 'Placements', 'Review'];

const TOTAL_ACCOUNTS = 55000;

// Simulates reach estimation based on targeting criteria
function estimateEligibleAccounts(form) {
  let pct = 1.0;

  // Role filtering
  if (form.roles.length > 0 && form.roles.length < 10) {
    pct *= Math.min(1, 0.12 * form.roles.length);
  }

  // Company size
  if (form.companySize.length > 0 && form.companySize.length < 5) {
    pct *= Math.min(1, 0.22 * form.companySize.length);
  }

  // Revenue range
  if (form.revenueRange.length > 0 && form.revenueRange.length < 5) {
    pct *= Math.min(1, 0.22 * form.revenueRange.length);
  }

  // Industry
  if (form.industries.length > 0 && form.industries.length < 12) {
    pct *= Math.min(1, 0.1 * form.industries.length);
  }

  // Matched targeting scopes narrow the pool
  if (form.matchedScopes && form.matchedScopes.length > 0) {
    form.matchedScopes.forEach((scope) => {
      // Each scope narrows by a factor based on its type
      const factors = { metric: 0.6, segment: 0.45, behavior: 0.5, exclusion: 0.7 };
      pct *= factors[scope.type] || 0.55;
    });
  }

  return Math.max(50, Math.round(TOTAL_ACCOUNTS * pct));
}

const EMPTY_FORM = {
  objective: '',
  recType: '',
  name: '',
  product: '',
  valueProp: '',
  cta: '',
  launchDate: '',
  owner: 'Sarah Chen',
  roles: [],
  companySize: [],
  revenueRange: [],
  industries: [],
  targetingQuery: '',
  matchedScopes: [],
  graphic: null,
  graphicMode: 'upload',
  brandRequestNote: '',
  trackingMethod: 'both',
  conversionEvent: '',
  conversionUrl: '',
  trackingNotes: '',
  emailCopy: {},
  placements: [],
};

export default function CampaignCreate() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addCampaign, campaigns } = useCampaigns();

  // Pre-fill from edit or fork
  const initForm = () => {
    const state = location.state;
    if (state?.editCampaignId) {
      const c = campaigns.find((x) => x.id === state.editCampaignId);
      if (c) return {
        ...EMPTY_FORM,
        name: c.name,
        valueProp: c.valueProp || '',
        launchDate: c.launchDate || '',
        owner: c.owner || 'Sarah Chen',
        placements: c.placements || [],
        roles: c.audiences || [],
      };
    }
    if (state?.forkData) {
      const f = state.forkData;
      return {
        ...EMPTY_FORM,
        name: f.name || '',
        valueProp: f.valueProp || '',
        launchDate: f.launchDate || '',
        owner: f.owner || 'Sarah Chen',
        placements: f.placements || [],
        roles: f.audiences || [],
      };
    }
    return EMPTY_FORM;
  };

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initForm);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const toggleItem = (field, item) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter((x) => x !== item)
        : [...prev[field], item],
    }));
  };

  const setMetric = (metricId, value) => {
    setForm((prev) => ({
      ...prev,
      metrics: value
        ? { ...prev.metrics, [metricId]: value }
        : Object.fromEntries(Object.entries(prev.metrics).filter(([k]) => k !== metricId)),
    }));
  };

  const canAdvance = (() => {
    switch (step) {
      case 0: return form.objective && form.recType && form.name && form.valueProp && form.launchDate;
      case 1: return form.roles.length > 0;
      case 2: return form.targetingQuery.length > 0;
      case 3: return form.placements.length > 0;
      default: return true;
    }
  })();

  const handleSubmit = () => {
    const campaign = addCampaign({
      ...form,
      audiences: [...form.roles.slice(0, 2), ...form.segments.slice(0, 1)],
    });
    navigate(`/campaigns/${campaign.id}`);
  };

  const devFillStep = () => {
    const daysFromNow = (n) => {
      const d = new Date();
      d.setDate(d.getDate() + n);
      return d.toISOString().split('T')[0];
    };
    switch (step) {
      case 0:
        setForm((prev) => ({
          ...prev,
          objective: 'activation',
          recType: 'profit',
          name: 'Ramp Procurement Launch — Q1',
          valueProp: 'Centralize purchase requests and vendor management. Get full visibility into spend before it happens.',
          launchDate: daysFromNow(14),
          graphicMode: 'request-brand',
          brandRequestNote: 'Need hero illustration for procurement module launch',
        }));
        break;
      case 1:
        setForm((prev) => ({
          ...prev,
          roles: ['Admin', 'Finance Manager', 'Procurement Manager'],
          companySize: ['201–500 employees', '501–1,000 employees'],
          revenueRange: ['$50M–$250M', '$250M–$1B'],
          industries: ['Technology', 'Financial Services', 'Professional Services'],
        }));
        break;
      case 2:
        setForm((prev) => ({
          ...prev,
          targetingQuery: 'Accounts with active bill pay but no procurement enabled, monthly spend over $50K, onboarded 90+ days',
          matchedScopes: [
            { label: 'bill_pay.active = true', type: 'metric', confidence: 0.95 },
            { label: 'procurement.enabled = false', type: 'exclusion', confidence: 0.92 },
            { label: 'monthly_spend > $50K', type: 'metric', confidence: 0.88 },
            { label: 'account_age > 90 days', type: 'segment', confidence: 0.85 },
          ],
          trackingMethod: 'both',
          conversionEvent: 'procurement_module_activated',
          conversionUrl: '/procurement/setup',
          trackingNotes: 'Track activation within 7 days of impression',
        }));
        break;
      case 3:
        setForm((prev) => ({
          ...prev,
          placements: ['homepage-rec', 'upsell-modal', 'action-bar', 'feature-digest'],
          emailCopy: {
            'feature-digest': {
              mode: 'ai',
              subject: 'Stop rogue spend before it starts — meet Ramp Procurement',
              body: 'Hi {{first_name}},\n\nYour team processes {{monthly_bills}} bills per month through Ramp — but purchase requests still happen over Slack and email.\n\nRamp Procurement gives you one place to manage vendor requests, approvals, and spend — before a dollar leaves the account.\n\nTake 5 minutes to see how it works →',
            },
          },
        }));
        break;
      default:
        break;
    }
  };

  const devFillAll = () => {
    const daysFromNow = (n) => {
      const d = new Date();
      d.setDate(d.getDate() + n);
      return d.toISOString().split('T')[0];
    };
    setForm({
      objective: 'activation',
      recType: 'profit',
      name: 'Ramp Procurement Launch — Q1',
      product: '',
      valueProp: 'Centralize purchase requests and vendor management. Get full visibility into spend before it happens.',
      cta: '',
      launchDate: daysFromNow(14),
      owner: 'Sarah Chen',
      roles: ['Admin', 'Finance Manager', 'Procurement Manager'],
      companySize: ['201–500 employees', '501–1,000 employees'],
      revenueRange: ['$50M–$250M', '$250M–$1B'],
      industries: ['Technology', 'Financial Services', 'Professional Services'],
      targetingQuery: 'Accounts with active bill pay but no procurement enabled, monthly spend over $50K, onboarded 90+ days',
      matchedScopes: [
        { label: 'bill_pay.active = true', type: 'metric', confidence: 0.95 },
        { label: 'procurement.enabled = false', type: 'exclusion', confidence: 0.92 },
        { label: 'monthly_spend > $50K', type: 'metric', confidence: 0.88 },
        { label: 'account_age > 90 days', type: 'segment', confidence: 0.85 },
      ],
      graphic: null,
      graphicMode: 'request-brand',
      brandRequestNote: 'Need hero illustration for procurement module launch',
      trackingMethod: 'both',
      conversionEvent: 'procurement_module_activated',
      conversionUrl: '/procurement/setup',
      trackingNotes: 'Track activation within 7 days of impression',
      emailCopy: {
        'feature-digest': {
          mode: 'ai',
          subject: 'Stop rogue spend before it starts — meet Ramp Procurement',
          body: 'Hi {{first_name}},\n\nYour team processes {{monthly_bills}} bills per month through Ramp — but purchase requests still happen over Slack and email.\n\nRamp Procurement gives you one place to manage vendor requests, approvals, and spend — before a dollar leaves the account.\n\nTake 5 minutes to see how it works →',
        },
      },
      placements: ['homepage-rec', 'upsell-modal', 'action-bar', 'feature-digest'],
    });
    setStep(4);
  };

  useDevAction(devFillStep);

  return (
    <div className="animate-fade-in">
      <button
        onClick={() => (step > 0 ? setStep(step - 1) : navigate('/campaigns'))}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        {step > 0 ? 'Back' : 'Campaigns'}
      </button>

      <h1 className="text-2xl font-bold tracking-tight mb-2">New Campaign</h1>

      {/* Stepper */}
      <div className="flex items-center gap-1.5 mb-8">
        {STEPS.map((label, i) => (
          <React.Fragment key={label}>
            <button
              onClick={() => i < step && setStep(i)}
              className={`flex items-center gap-1.5 ${i < step ? 'cursor-pointer' : 'cursor-default'}`}
            >
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                  i < step
                    ? 'bg-emerald-600 text-white'
                    : i === step
                    ? 'bg-foreground text-background'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span
                className={`text-[12px] font-medium hidden sm:inline ${
                  i <= step ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                {label}
              </span>
            </button>
            {i < STEPS.length - 1 && (
              <div className={`h-px w-6 sm:w-10 ${i < step ? 'bg-emerald-600' : 'bg-border'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step 0: Ad Details */}
      {step === 0 && (
        <div className="max-w-xl space-y-5 animate-fade-in">
          <SectionHeader
            title="Ad Details"
            description="Choose your objective and define the core campaign message."
          />

          <Field label="Campaign Objective">
            <div className="grid grid-cols-2 gap-3">
              {OBJECTIVES.map((obj) => {
                const isSelected = form.objective === obj.id;
                const ObjIcon = { rocket: Rocket, 'trending-up': TrendingUp, 'arrow-up-circle': ArrowUpCircle, 'git-branch': GitBranch }[obj.icon] || Rocket;
                const colorClasses = {
                  emerald: { bg: 'bg-emerald-50', border: 'border-emerald-600', icon: 'text-emerald-600', ring: 'ring-emerald-600' },
                  blue: { bg: 'bg-blue-50', border: 'border-blue-600', icon: 'text-blue-600', ring: 'ring-blue-600' },
                  purple: { bg: 'bg-purple-50', border: 'border-purple-600', icon: 'text-purple-600', ring: 'ring-purple-600' },
                  amber: { bg: 'bg-amber-50', border: 'border-amber-600', icon: 'text-amber-600', ring: 'ring-amber-600' },
                }[obj.color];
                return (
                  <button
                    key={obj.id}
                    onClick={() => update('objective', obj.id)}
                    className={`relative flex items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                      isSelected
                        ? `${colorClasses.border} ${colorClasses.bg} ring-1 ${colorClasses.ring}`
                        : 'border-border bg-card hover:border-foreground/20 hover:shadow-sm'
                    }`}
                  >
                    {isSelected && (
                      <div className={`absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full ${colorClasses.border.replace('border', 'bg')}`}>
                        <Check className="h-3 w-3 text-white" />
                      </div>
                    )}
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${isSelected ? colorClasses.bg : 'bg-muted'}`}>
                      <ObjIcon className={`h-4 w-4 ${isSelected ? colorClasses.icon : 'text-muted-foreground'}`} />
                    </div>
                    <div>
                      <span className="text-[13px] font-semibold text-foreground">{obj.label}</span>
                      <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{obj.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="Campaign Name">
            <input
              type="text"
              placeholder="e.g., Ramp Travel Launch"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className="input-field"
            />
          </Field>
          <Field label="Recommendation Type">
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => update('recType', 'profit')}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all ${
                  form.recType === 'profit'
                    ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600'
                    : 'border-border bg-card hover:border-foreground/20 hover:shadow-sm'
                }`}
              >
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg mb-2 ${form.recType === 'profit' ? 'bg-emerald-100' : 'bg-muted'}`}>
                  <TrendingUp className={`h-4 w-4 ${form.recType === 'profit' ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                </div>
                <span className="text-[13px] font-semibold text-foreground">Profit Driving</span>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                  Upsell, cross-sell, or activation that directly drives revenue growth.
                </p>
              </button>
              <button
                onClick={() => update('recType', 'health')}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all ${
                  form.recType === 'health'
                    ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600'
                    : 'border-border bg-card hover:border-foreground/20 hover:shadow-sm'
                }`}
              >
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg mb-2 ${form.recType === 'health' ? 'bg-blue-100' : 'bg-muted'}`}>
                  <Users className={`h-4 w-4 ${form.recType === 'health' ? 'text-blue-600' : 'text-muted-foreground'}`} />
                </div>
                <span className="text-[13px] font-semibold text-foreground">Customer Health</span>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                  Adoption, engagement, or retention that improves customer outcomes.
                </p>
              </button>
            </div>
          </Field>

          <Field label="Value Proposition">
            <textarea
              rows={3}
              placeholder="What's the key value message for this campaign?"
              value={form.valueProp}
              onChange={(e) => update('valueProp', e.target.value)}
              className="input-field resize-none"
            />
          </Field>
          <Field label="Launch Date">
            <input
              type="date"
              value={form.launchDate}
              onChange={(e) => update('launchDate', e.target.value)}
              className="input-field"
            />
          </Field>

          {/* Creative / Graphic */}
          <Field label="Campaign Graphic">
            <div className="flex gap-2 mb-3">
              <button
                onClick={() => update('graphicMode', 'upload')}
                className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-[12px] font-medium transition-all ${
                  form.graphicMode === 'upload'
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-card text-muted-foreground hover:border-foreground/30'
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                Upload graphic
              </button>
              <button
                onClick={() => update('graphicMode', 'request-brand')}
                className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-[12px] font-medium transition-all ${
                  form.graphicMode === 'request-brand'
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-card text-muted-foreground hover:border-foreground/30'
                }`}
              >
                <Palette className="h-3.5 w-3.5" />
                Request from Brand
              </button>
            </div>

            {form.graphicMode === 'upload' && (
              <>
                {form.graphic ? (
                  <div className="relative rounded-lg border border-border bg-muted/30 p-3 flex items-center gap-3">
                    <div className="w-16 h-16 rounded-md bg-gradient-to-br from-muted to-muted/50 border border-border flex items-center justify-center overflow-hidden">
                      <img src={form.graphic.url} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-foreground truncate">{form.graphic.name}</p>
                      <p className="text-[11px] text-muted-foreground">Uploaded</p>
                    </div>
                    <button
                      onClick={() => update('graphic', null)}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-border hover:bg-accent transition-colors"
                    >
                      <X className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/20 p-8 cursor-pointer hover:border-foreground/30 hover:bg-muted/30 transition-all">
                    <Upload className="h-6 w-6 text-muted-foreground mb-2" />
                    <span className="text-[13px] font-medium text-foreground">Click to upload</span>
                    <span className="text-[11px] text-muted-foreground mt-1">PNG, JPG, SVG up to 5MB</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          update('graphic', {
                            name: file.name,
                            url: URL.createObjectURL(file),
                          });
                        }
                      }}
                    />
                  </label>
                )}
              </>
            )}

            {form.graphicMode === 'request-brand' && (
              <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-4">
                <div className="flex items-start gap-3">
                  <Palette className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-[13px] font-medium text-foreground mb-1">
                      Brand will create assets for this campaign
                    </p>
                    <p className="text-[12px] text-muted-foreground mb-3">
                      Add notes on style, dimensions, or references to help the Brand team.
                    </p>
                    <textarea
                      rows={3}
                      placeholder="e.g., Need hero image for login billboard (1440x400), dark theme, product screenshot preferred..."
                      value={form.brandRequestNote}
                      onChange={(e) => update('brandRequestNote', e.target.value)}
                      className="input-field resize-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </Field>
        </div>
      )}

      {/* Step 1: Audience */}
      {step === 1 && (
        <div className="flex gap-6 animate-fade-in">
          <div className="flex-1 max-w-2xl space-y-6">
            <SectionHeader
              title="Audience"
              description="Define who should see this campaign by role, company profile, and industry."
            />

            <Field label="Role Type">
              <ChipGroup items={ROLE_TYPES} selected={form.roles} onToggle={(r) => toggleItem('roles', r)} />
            </Field>

            <div className="grid grid-cols-2 gap-5">
              <Field label="Company Size">
                <div className="space-y-1.5">
                  {COMPANY_SIZES.map((size) => (
                    <label key={size} className="flex items-center gap-2.5 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={form.companySize.includes(size)}
                        onChange={() => toggleItem('companySize', size)}
                        className="h-4 w-4 rounded border-border text-foreground focus:ring-ring accent-foreground"
                      />
                      <span className="text-[13px] text-muted-foreground group-hover:text-foreground transition-colors">
                        {size}
                      </span>
                    </label>
                  ))}
                </div>
              </Field>

              <Field label="Revenue Range">
                <div className="space-y-1.5">
                  {REVENUE_RANGES.map((range) => (
                    <label key={range} className="flex items-center gap-2.5 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={form.revenueRange.includes(range)}
                        onChange={() => toggleItem('revenueRange', range)}
                        className="h-4 w-4 rounded border-border text-foreground focus:ring-ring accent-foreground"
                      />
                      <span className="text-[13px] text-muted-foreground group-hover:text-foreground transition-colors">
                        {range}
                      </span>
                    </label>
                  ))}
                </div>
              </Field>
            </div>

            <Field label="Industry">
              <ChipGroup items={INDUSTRIES} selected={form.industries} onToggle={(i) => toggleItem('industries', i)} />
            </Field>
          </div>
          <ReachEstimator form={form} />
        </div>
      )}

      {/* Step 2: Targeting */}
      {step === 2 && (
        <div className="flex gap-6 animate-fade-in">
        <div className="flex-1 max-w-2xl space-y-6">
          <SectionHeader
            title="Targeting"
            description="Describe your ideal audience in plain language and we'll match it to available scopes."
          />

          <TargetingInput
            value={form.targetingQuery}
            matchedScopes={form.matchedScopes}
            onChange={(query, scopes) => {
              update('targetingQuery', query);
              update('matchedScopes', scopes);
            }}
          />

          {/* Conversion Tracking */}
          <div className="mt-2 pt-6 border-t border-border">
            <Field label="Conversion Tracking">
              <p className="text-[12px] text-muted-foreground mb-3 -mt-1">
                Define how conversions are measured so campaign performance can be attributed.
              </p>

              <div className="flex gap-2 mb-4">
                {[
                  { value: 'frontend', label: 'Frontend tag', icon: '{ }' },
                  { value: 'backend', label: 'Backend event', icon: '< >' },
                  { value: 'both', label: 'Both', icon: null },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => update('trackingMethod', opt.value)}
                    className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-[12px] font-medium transition-all ${
                      form.trackingMethod === opt.value
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border bg-card text-muted-foreground hover:border-foreground/30'
                    }`}
                  >
                    {opt.icon && <span className="font-mono text-[11px]">{opt.icon}</span>}
                    {opt.label}
                  </button>
                ))}
              </div>

              {(form.trackingMethod === 'frontend' || form.trackingMethod === 'both') && (
                <div className="rounded-lg border border-border bg-muted/30 p-4 mb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Code2 className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Frontend Snippet</span>
                  </div>
                  <div className="relative">
                    <pre className="rounded-md bg-foreground/[0.05] border border-border p-3 text-[11px] font-mono text-foreground leading-relaxed overflow-x-auto">
{`// Add to conversion page
ramp.track('campaign_conversion', {
  campaign_id: '${form.name ? form.name.toLowerCase().replace(/\\s+/g, '-') : 'campaign-id'}',
  product: '${form.product || 'product-name'}',
  action: '${form.cta || 'cta-action'}',
  timestamp: Date.now()
});`}
                    </pre>
                    <button
                      onClick={() => navigator.clipboard?.writeText(`ramp.track('campaign_conversion', { campaign_id: '${form.name?.toLowerCase().replace(/\s+/g, '-')}' })`)}
                      className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-md bg-card border border-border hover:bg-accent transition-colors"
                    >
                      <Copy className="h-3 w-3 text-muted-foreground" />
                    </button>
                  </div>
                </div>
              )}

              {(form.trackingMethod === 'backend' || form.trackingMethod === 'both') && (
                <div className="rounded-lg border border-border bg-muted/30 p-4 mb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Code2 className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Backend Event</span>
                  </div>
                  <div className="relative">
                    <pre className="rounded-md bg-foreground/[0.05] border border-border p-3 text-[11px] font-mono text-foreground leading-relaxed overflow-x-auto">
{`# Emit on conversion endpoint
analytics.track(
  event="campaign_conversion",
  properties={
    "campaign_id": "${form.name ? form.name.toLowerCase().replace(/\\s+/g, '-') : 'campaign-id'}",
    "product": "${form.product || 'product-name'}",
    "user_id": user.id,
    "conversion_type": "signup | activation | upgrade"
  }
)`}
                    </pre>
                    <button
                      onClick={() => navigator.clipboard?.writeText(`analytics.track(event="campaign_conversion", properties={"campaign_id": "${form.name?.toLowerCase().replace(/\s+/g, '-')}"})`)}
                      className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-md bg-card border border-border hover:bg-accent transition-colors"
                    >
                      <Copy className="h-3 w-3 text-muted-foreground" />
                    </button>
                  </div>
                </div>
              )}

              <Field label="Conversion Event Name">
                <input
                  type="text"
                  placeholder="e.g., travel_signup, bill_pay_activated"
                  value={form.conversionEvent}
                  onChange={(e) => update('conversionEvent', e.target.value)}
                  className="input-field font-mono text-[13px]"
                />
              </Field>

              <div className="mt-3">
                <Field label="Conversion URL (optional)">
                  <input
                    type="text"
                    placeholder="e.g., /travel/onboarding/complete"
                    value={form.conversionUrl}
                    onChange={(e) => update('conversionUrl', e.target.value)}
                    className="input-field font-mono text-[13px]"
                  />
                </Field>
              </div>

              <div className="mt-3">
                <Field label="Tracking Notes">
                  <textarea
                    rows={2}
                    placeholder="Any notes for eng on conversion tracking implementation..."
                    value={form.trackingNotes}
                    onChange={(e) => update('trackingNotes', e.target.value)}
                    className="input-field resize-none"
                  />
                </Field>
              </div>
            </Field>
          </div>
        </div>
        <ReachEstimator form={form} />
        </div>
      )}

      {/* Step 3: Placements */}
      {step === 3 && (
        <PlacementSelector
          selected={form.placements}
          onToggle={(id) =>
            update(
              'placements',
              form.placements.includes(id)
                ? form.placements.filter((p) => p !== id)
                : [...form.placements, id]
            )
          }
          campaignData={{ name: form.name, product: form.product, valueProp: form.valueProp, cta: form.cta }}
          emailCopy={form.emailCopy}
          onEmailCopyChange={(placementId, copyData) =>
            update('emailCopy', { ...form.emailCopy, [placementId]: copyData })
          }
        />
      )}

      {/* Step 4: Review */}
      {step === 4 && (() => {
        const allPlacements = [...PLACEMENTS.global, ...PLACEMENTS.contextual, ...PLACEMENTS.email];
        const selectedPlacements = form.placements.map((id) => allPlacements.find((p) => p.id === id)).filter(Boolean);
        const objective = OBJECTIVES.find((o) => o.id === form.objective);
        return (
          <div className="max-w-2xl animate-fade-in space-y-3">
            <SectionHeader title="Review & Submit" description="Confirm everything looks right, then submit." />

            {/* Ad Details */}
            <ReviewSection title="Ad Details" step={0} onEdit={setStep}>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                <ReviewField label="Objective">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold bg-${objective?.color}-50 text-${objective?.color}-700`}>
                    {objective?.label || '—'}
                  </span>
                </ReviewField>
                <ReviewField label="Type">
                  <span className="text-[13px] text-foreground">{form.recType === 'profit' ? 'Profit Driving' : 'Customer Health'}</span>
                </ReviewField>
                <ReviewField label="Campaign Name" full>
                  <span className="text-[13px] font-medium text-foreground">{form.name}</span>
                </ReviewField>
                <ReviewField label="Value Proposition" full>
                  <span className="text-[13px] text-foreground leading-relaxed">{form.valueProp}</span>
                </ReviewField>
                <ReviewField label="Launch Date">
                  <span className="text-[13px] font-mono text-foreground">
                    {form.launchDate ? new Date(form.launchDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                  </span>
                </ReviewField>
                <ReviewField label="Creative">
                  <span className="text-[13px] text-foreground">
                    {form.graphicMode === 'upload'
                      ? form.graphic ? form.graphic.name : 'No graphic'
                      : 'Requested from Brand'}
                  </span>
                </ReviewField>
              </div>
            </ReviewSection>

            {/* Audience */}
            <ReviewSection title="Audience" step={1} onEdit={setStep}>
              <div className="space-y-2.5">
                <ReviewField label="Roles">
                  <div className="flex flex-wrap gap-1">
                    {form.roles.length > 0 ? form.roles.map((r) => (
                      <span key={r} className="inline-flex rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 text-[11px] font-medium text-blue-700">{r}</span>
                    )) : <span className="text-[12px] text-muted-foreground">None selected</span>}
                  </div>
                </ReviewField>
                <ReviewField label="Company Size">
                  <div className="flex flex-wrap gap-1">
                    {form.companySize.length > 0 ? form.companySize.map((s) => (
                      <span key={s} className="inline-flex rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">{s}</span>
                    )) : <span className="text-[12px] text-muted-foreground">Any</span>}
                  </div>
                </ReviewField>
                <ReviewField label="Revenue">
                  <div className="flex flex-wrap gap-1">
                    {form.revenueRange.length > 0 ? form.revenueRange.map((r) => (
                      <span key={r} className="inline-flex rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">{r}</span>
                    )) : <span className="text-[12px] text-muted-foreground">Any</span>}
                  </div>
                </ReviewField>
                <ReviewField label="Industries">
                  <div className="flex flex-wrap gap-1">
                    {form.industries.length > 0 ? form.industries.map((ind) => (
                      <span key={ind} className="inline-flex rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">{ind}</span>
                    )) : <span className="text-[12px] text-muted-foreground">All industries</span>}
                  </div>
                </ReviewField>
              </div>
            </ReviewSection>

            {/* Targeting */}
            <ReviewSection title="Targeting & Tracking" step={2} onEdit={setStep}>
              <div className="space-y-2.5">
                <ReviewField label="Query">
                  <span className="text-[13px] text-foreground">{form.targetingQuery || '—'}</span>
                </ReviewField>
                {form.matchedScopes?.length > 0 && (
                  <ReviewField label="Matched Scopes">
                    <div className="space-y-1">
                      {form.matchedScopes.map((scope, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <code className="text-[11px] font-mono text-foreground bg-muted rounded px-1.5 py-0.5">{scope.label}</code>
                          <div className="w-12 h-1 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full ${scope.confidence >= 0.9 ? 'bg-emerald-500' : scope.confidence >= 0.8 ? 'bg-amber-500' : 'bg-red-400'}`}
                              style={{ width: `${scope.confidence * 100}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-mono text-muted-foreground">{Math.round(scope.confidence * 100)}%</span>
                        </div>
                      ))}
                    </div>
                  </ReviewField>
                )}
                <ReviewField label="Tracking">
                  <span className="text-[13px] text-foreground">
                    {form.trackingMethod === 'both' ? 'Frontend + Backend' : form.trackingMethod === 'frontend' ? 'Frontend tag' : 'Backend event'}
                  </span>
                  {form.conversionEvent && (
                    <code className="ml-2 text-[11px] font-mono text-muted-foreground bg-muted rounded px-1.5 py-0.5">{form.conversionEvent}</code>
                  )}
                </ReviewField>
              </div>
            </ReviewSection>

            {/* Placements */}
            <ReviewSection title="Placements" step={3} onEdit={setStep}>
              <div className="grid grid-cols-2 gap-2">
                {selectedPlacements.map((p) => (
                  <div key={p.id} className="flex items-center gap-2.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2">
                    <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-foreground truncate">{p.name}</p>
                      <p className="text-[10px] text-muted-foreground">{p.reach}</p>
                    </div>
                  </div>
                ))}
              </div>
              {Object.keys(form.emailCopy).length > 0 && (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Email Copy</p>
                  {Object.entries(form.emailCopy).map(([id, copy]) => {
                    const placement = allPlacements.find((p) => p.id === id);
                    return (
                      <div key={id} className="rounded-lg bg-muted/50 px-3 py-2 mt-1">
                        <p className="text-[11px] font-semibold text-foreground">{placement?.name}: {copy.subject}</p>
                        <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">{copy.body}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </ReviewSection>
          </div>
        );
      })()}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-8 pt-6 border-t border-border max-w-2xl">
        <button
          onClick={() => (step > 0 ? setStep(step - 1) : navigate('/campaigns'))}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          {step > 0 ? 'Previous step' : 'Cancel'}
        </button>
        <button
          onClick={() => (step < STEPS.length - 1 ? setStep(step + 1) : handleSubmit())}
          disabled={!canAdvance}
          className="inline-flex items-center gap-2 rounded-lg bg-foreground px-5 py-2.5 text-[13px] font-semibold text-background transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {step < STEPS.length - 1 ? (
            <>
              Continue
              <ArrowRight className="h-4 w-4" />
            </>
          ) : (
            <>
              <Check className="h-4 w-4" />
              Submit Campaign
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function SectionHeader({ title, description }) {
  return (
    <div className="mb-2">
      <h2 className="text-[15px] font-bold text-foreground">{title}</h2>
      <p className="text-[13px] text-muted-foreground mt-0.5">{description}</p>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}

function ChipGroup({ items, selected, onToggle }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <button
          key={item}
          onClick={() => onToggle(item)}
          className={`rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-all ${
            selected.includes(item)
              ? 'border-foreground bg-foreground text-background'
              : 'border-border bg-card text-muted-foreground hover:border-foreground/30'
          }`}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

function ReviewSection({ title, step, onEdit, children }) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-muted/30">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
        {onEdit && (
          <button
            onClick={() => onEdit(step)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:text-primary/80 transition-colors"
          >
            <Pencil className="h-3 w-3" />
            Edit
          </button>
        )}
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

function ReviewField({ label, children, full }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
      <div>{children}</div>
    </div>
  );
}

function ReachEstimator({ form }) {
  const eligible = estimateEligibleAccounts(form);
  const pct = ((eligible / TOTAL_ACCOUNTS) * 100).toFixed(1);
  const barWidth = Math.max(2, Math.min(100, (eligible / TOTAL_ACCOUNTS) * 100));

  const filters = [];
  if (form.roles.length > 0) filters.push({ label: 'Roles', value: form.roles.length });
  if (form.companySize.length > 0) filters.push({ label: 'Company sizes', value: form.companySize.length });
  if (form.revenueRange.length > 0) filters.push({ label: 'Revenue ranges', value: form.revenueRange.length });
  if (form.industries.length > 0) filters.push({ label: 'Industries', value: form.industries.length });
  if (form.matchedScopes?.length > 0) filters.push({ label: 'Targeting scopes', value: form.matchedScopes.length });

  return (
    <div className="w-56 shrink-0">
      <div className="sticky top-8 rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Estimated Reach
          </span>
        </div>

        <div>
          <p className="text-3xl font-bold font-mono text-foreground leading-none">
            {eligible.toLocaleString()}
          </p>
          <p className="text-[12px] text-muted-foreground mt-1">
            of {TOTAL_ACCOUNTS.toLocaleString()} accounts ({pct}%)
          </p>
        </div>

        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-500 ease-out"
            style={{ width: `${barWidth}%` }}
          />
        </div>

        {filters.length > 0 && (
          <div className="pt-3 border-t border-border space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Active filters
            </p>
            {filters.map((f, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">{f.label}</span>
                <span className="text-[11px] font-mono font-medium text-foreground">{f.value}</span>
              </div>
            ))}
          </div>
        )}

        {filters.length === 0 && (
          <p className="text-[11px] text-muted-foreground text-center py-2">
            No filters applied yet. All accounts eligible.
          </p>
        )}
      </div>
    </div>
  );
}

/* ─── Natural Language Targeting ─── */

const SCOPE_LIBRARY = [
  { label: 'Monthly card spend > $50K', type: 'metric', keywords: ['spend', 'high spend', 'card spend', 'volume', 'monthly', '50k', 'high value'] },
  { label: 'Monthly card spend > $100K', type: 'metric', keywords: ['spend', 'high spend', '100k', 'big spender', 'large spend'] },
  { label: 'Card utilization > 75%', type: 'metric', keywords: ['utilization', 'active', 'usage', 'using cards', 'card usage'] },
  { label: 'Card utilization < 25%', type: 'metric', keywords: ['low utilization', 'not using', 'underutilized', 'low usage', 'inactive cards'] },
  { label: 'Account age < 90 days', type: 'metric', keywords: ['new', 'recent', 'onboarded', 'just signed up', 'new customer', 'recently joined'] },
  { label: 'Account age > 1 year', type: 'metric', keywords: ['long-term', 'established', 'mature', 'loyal', 'existing customer', 'tenured'] },
  { label: '50+ active cards', type: 'metric', keywords: ['large team', 'many cards', 'big company', 'scaled', 'lots of cards', '50 cards'] },
  { label: 'Enterprise tier', type: 'segment', keywords: ['enterprise', 'large', 'big company', 'fortune 500'] },
  { label: 'Mid-market tier', type: 'segment', keywords: ['mid-market', 'mid market', 'midsize', 'medium'] },
  { label: 'SMB tier', type: 'segment', keywords: ['smb', 'small business', 'small', 'startup', 'early stage'] },
  { label: 'High-growth accounts', type: 'segment', keywords: ['growth', 'high growth', 'growing', 'scaling', 'fast growing'] },
  { label: 'At-risk accounts', type: 'segment', keywords: ['risk', 'at risk', 'churn', 'declining', 'at-risk', 'unhappy'] },
  { label: 'Upsell candidates', type: 'segment', keywords: ['upsell', 'upgrade', 'ready to upgrade', 'potential', 'expansion'] },
  { label: 'Low engagement', type: 'segment', keywords: ['low engagement', 'dormant', 'not engaged', 'inactive', 'disengaged'] },
  { label: 'Power users', type: 'segment', keywords: ['power user', 'heavy user', 'active', 'engaged', 'champion'] },
  { label: 'Bill Pay not activated', type: 'behavior', keywords: ['bill pay', 'no bill pay', 'haven\'t activated bill pay', 'bill payment'] },
  { label: 'Travel not activated', type: 'behavior', keywords: ['travel', 'no travel', 'haven\'t tried travel', 'not using travel'] },
  { label: 'Procurement not activated', type: 'behavior', keywords: ['procurement', 'no procurement', 'not using procurement'] },
  { label: 'Reimbursements not activated', type: 'behavior', keywords: ['reimbursement', 'no reimbursement', 'not using reimbursements'] },
  { label: 'No integrations connected', type: 'behavior', keywords: ['integration', 'no integration', 'not connected', 'erp', 'accounting'] },
  { label: 'Exclude already using this feature', type: 'exclusion', keywords: ['exclude', 'not already', 'haven\'t', 'don\'t already', 'who don\'t', 'exclude existing'] },
  { label: 'Recently onboarded (< 60 days)', type: 'segment', keywords: ['recently onboarded', 'new account', 'just started', 'fresh'] },
  { label: 'Finance team roles only', type: 'segment', keywords: ['finance', 'finance team', 'accounting', 'cfo', 'controller'] },
  { label: 'Admin roles only', type: 'segment', keywords: ['admin', 'administrator', 'account owner'] },
];

function matchScopes(query) {
  if (!query || query.length < 3) return [];
  const lower = query.toLowerCase();
  const scored = SCOPE_LIBRARY.map((scope) => {
    let score = 0;
    scope.keywords.forEach((kw) => {
      if (lower.includes(kw)) {
        score += kw.length;
      }
    });
    // Partial word matching
    const words = lower.split(/\s+/);
    words.forEach((word) => {
      if (word.length >= 3) {
        scope.keywords.forEach((kw) => {
          if (kw.includes(word)) score += word.length * 0.5;
        });
      }
    });
    return { ...scope, score, confidence: Math.min(0.98, score / 20) };
  });
  return scored
    .filter((s) => s.score > 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(({ label, type, confidence }) => ({ label, type, confidence }));
}

const TYPE_COLORS = {
  metric: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', badge: 'Metric' },
  segment: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', badge: 'Segment' },
  behavior: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', badge: 'Behavior' },
  exclusion: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', badge: 'Exclusion' },
};

function TargetingInput({ value, matchedScopes, onChange }) {
  const [query, setQuery] = useState(value || '');
  const [scopes, setScopes] = useState(matchedScopes || []);
  const [isTyping, setIsTyping] = useState(false);

  const handleChange = (e) => {
    const q = e.target.value;
    setQuery(q);
    setIsTyping(true);

    // Debounce scope matching
    clearTimeout(handleChange._timer);
    handleChange._timer = setTimeout(() => {
      const matched = matchScopes(q);
      setScopes(matched);
      onChange(q, matched);
      setIsTyping(false);
    }, 400);
  };

  const removeScope = (label) => {
    const updated = scopes.filter((s) => s.label !== label);
    setScopes(updated);
    onChange(query, updated);
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <textarea
          rows={4}
          value={query}
          onChange={handleChange}
          placeholder="Describe your target audience in plain language...

e.g., &quot;Enterprise accounts spending over $100K/month that haven't activated Bill Pay yet, excluding accounts that are already at-risk&quot;"
          className="w-full rounded-xl border border-border bg-card px-4 py-3.5 text-[14px] leading-relaxed placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-ring resize-none"
        />
        {isTyping && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <div className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
            Matching scopes...
          </div>
        )}
      </div>

      {/* Matched scopes */}
      {scopes.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
            Matched Scopes ({scopes.length})
          </p>
          <div className="space-y-2">
            {scopes.map((scope) => {
              const colors = TYPE_COLORS[scope.type] || TYPE_COLORS.segment;
              const confidencePct = Math.round(scope.confidence * 100);
              return (
                <div
                  key={scope.label}
                  className={`flex items-center justify-between rounded-lg border ${colors.border} ${colors.bg} px-3.5 py-2.5`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${colors.text} bg-white/60`}>
                      {colors.badge}
                    </span>
                    <span className={`text-[13px] font-medium ${colors.text}`}>{scope.label}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-12 h-1.5 rounded-full bg-white/60 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${confidencePct > 70 ? 'bg-emerald-500' : confidencePct > 40 ? 'bg-amber-500' : 'bg-red-400'}`}
                          style={{ width: `${confidencePct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground">{confidencePct}%</span>
                    </div>
                    <button
                      onClick={() => removeScope(scope.label)}
                      className={`flex h-5 w-5 items-center justify-center rounded ${colors.text} hover:bg-white/40 transition-colors`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {query.length > 0 && scopes.length === 0 && !isTyping && (
        <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-[12px] text-muted-foreground">
          No scopes matched yet. Try being more specific — e.g., mention spend levels, account types, features, or behaviors.
        </div>
      )}
    </div>
  );
}
