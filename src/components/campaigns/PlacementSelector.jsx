import React, { useState } from 'react';
import {
  Monitor,
  LayoutDashboard,
  Layers,
  Maximize,
  Bell,
  Table,
  PanelTop,
  Mail,
  UserRound,
  Check,
  Eye,
  X,
  Sparkles,
  PenLine,
  Send as SendIcon,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { PLACEMENTS } from '../../data/mockData';

const ICON_MAP = {
  monitor: Monitor,
  'layout-dashboard': LayoutDashboard,
  'square-stack': Layers,
  maximize: Maximize,
  badge: Bell,
  table: Table,
  'panel-top': PanelTop,
  mail: Mail,
  'user-round': UserRound,
};

const CATEGORIES = [
  { key: 'global', label: 'Global', description: 'High-visibility placements across the entire product.' },
  { key: 'contextual', label: 'Contextual', description: 'Appear within specific workflows and pages.' },
  { key: 'email', label: 'Email', description: 'Reach users outside the product via email channels.' },
];

const EMAIL_PLACEMENT_IDS = PLACEMENTS.email.map((p) => p.id);

export default function PlacementSelector({ selected, onToggle, campaignData, emailCopy, onEmailCopyChange }) {
  const [previewId, setPreviewId] = useState(null);

  const allPlacements = [...PLACEMENTS.global, ...PLACEMENTS.contextual, ...PLACEMENTS.email];
  const previewPlacement = previewId ? allPlacements.find((p) => p.id === previewId) : null;

  const selectedEmails = selected.filter((id) => EMAIL_PLACEMENT_IDS.includes(id));

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[15px] font-bold text-foreground">Placements</h2>
          <p className="text-[13px] text-muted-foreground mt-0.5">
            Select where this campaign should appear. Click the eye icon to preview.
          </p>
        </div>
        {selected.length > 0 && (
          <div className="rounded-lg bg-muted/50 border border-border px-3 py-1.5 text-[12px] font-semibold text-foreground">
            {selected.length} selected
          </div>
        )}
      </div>

      {CATEGORIES.map(({ key, label, description }) => (
        <div key={key}>
          <div className="mb-3">
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-foreground">{label}</h3>
            <p className="text-[12px] text-muted-foreground mt-0.5">{description}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PLACEMENTS[key].map((placement) => {
              const isSelected = selected.includes(placement.id);
              const Icon = ICON_MAP[placement.icon] || Monitor;
              return (
                <div
                  key={placement.id}
                  className={`group relative flex flex-col items-start rounded-xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-foreground bg-foreground/[0.03] ring-1 ring-foreground'
                      : 'border-border bg-card hover:border-foreground/30 hover:shadow-sm'
                  }`}
                >
                  {/* Top row: checkbox + preview */}
                  <div className="flex items-center justify-between w-full mb-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        isSelected ? 'bg-foreground/10' : 'bg-muted'
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${isSelected ? 'text-foreground' : 'text-muted-foreground'}`} />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => { e.stopPropagation(); setPreviewId(placement.id); }}
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
                        title="Preview placement"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      {isSelected && (
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-foreground">
                          <Check className="h-3 w-3 text-background" />
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => onToggle(placement.id)}
                    className="flex flex-col items-start text-left w-full"
                  >
                    <span className="text-[13px] font-semibold text-foreground">{placement.name}</span>
                    <span className="text-[12px] text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                      {placement.description}
                    </span>
                    <span className="mt-3 text-[11px] font-mono font-medium text-muted-foreground/70">
                      {placement.reach}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Email Copy Editor */}
      {selectedEmails.length > 0 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-foreground">Email Copy</h3>
            <p className="text-[12px] text-muted-foreground mt-0.5">
              Provide copy for each email placement, or request it from the lifecycle team.
            </p>
          </div>
          {selectedEmails.map((id) => {
            const placement = allPlacements.find((p) => p.id === id);
            const copy = emailCopy?.[id] || { mode: 'write', subject: '', body: '', requestNote: '' };
            return (
              <EmailCopyEditor
                key={id}
                placement={placement}
                copy={copy}
                campaignData={campaignData}
                onChange={(updated) => onEmailCopyChange?.(id, updated)}
              />
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {previewPlacement && (
        <PlacementPreview
          placement={previewPlacement}
          campaignData={campaignData}
          onClose={() => setPreviewId(null)}
        />
      )}
    </div>
  );
}

function PlacementPreview({ placement, campaignData, onClose }) {
  const { name, product, valueProp, cta } = campaignData || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-card rounded-2xl border border-border shadow-2xl animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between px-5 py-4 bg-card/95 backdrop-blur-sm border-b border-border z-10">
          <div>
            <h3 className="text-[14px] font-bold text-foreground">Preview: {placement.name}</h3>
            <p className="text-[12px] text-muted-foreground">{placement.reach}</p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-accent transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {/* Live mockup based on placement type */}
          <PreviewMockup
            placementId={placement.id}
            product={product}
            valueProp={valueProp}
            cta={cta}
            campaignName={name}
          />
        </div>
      </div>
    </div>
  );
}

function PreviewMockup({ placementId, product, valueProp, cta, campaignName }) {
  const prodName = product || 'Product Name';
  const prop = valueProp || 'Your value proposition will appear here.';
  const ctaText = cta || 'Learn More';
  const shortProp = prop.length > 80 ? prop.slice(0, 80) + '...' : prop;

  switch (placementId) {
    case 'login-billboard':
      return (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="bg-[#1a1a18] p-6 flex items-center justify-center min-h-[300px]">
            <div className="max-w-md text-center">
              <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                <span className="text-white text-2xl font-bold">R</span>
              </div>
              <h2 className="text-white text-xl font-bold mb-2">Introducing {prodName}</h2>
              <p className="text-white/60 text-sm mb-5 leading-relaxed">{shortProp}</p>
              <button className="bg-white text-[#1a1a18] px-6 py-2.5 rounded-lg text-sm font-semibold">
                {ctaText}
              </button>
            </div>
          </div>
          <div className="bg-muted/50 px-4 py-2.5 text-[11px] text-muted-foreground">
            Shown on login screen &middot; Full-width billboard &middot; Pre-authentication
          </div>
        </div>
      );

    case 'homepage-rec':
      return (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="bg-background p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">Recommended for you</p>
            <div className="rounded-lg border border-border p-4 bg-card hover:shadow-sm transition-shadow">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center shrink-0">
                  <span className="text-emerald-700 text-sm font-bold">R</span>
                </div>
                <div className="flex-1">
                  <p className="text-[13px] font-semibold text-foreground">{prodName}</p>
                  <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed">{shortProp}</p>
                  <button className="mt-3 text-[12px] font-semibold text-emerald-700 hover:underline">
                    {ctaText} &rarr;
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-3 rounded-lg border border-border border-dashed p-3 opacity-40">
              <div className="h-3 w-32 bg-muted rounded" />
              <div className="h-2.5 w-48 bg-muted rounded mt-2" />
            </div>
          </div>
          <div className="bg-muted/50 px-4 py-2.5 text-[11px] text-muted-foreground">
            Homepage recommendations feed &middot; Card format
          </div>
        </div>
      );

    case 'upsell-modal':
      return (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="bg-black/30 p-8 flex items-center justify-center min-h-[280px]">
            <div className="bg-card rounded-xl border border-border shadow-xl max-w-sm w-full p-6">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center mb-4">
                <span className="text-emerald-700 text-sm font-bold">R</span>
              </div>
              <h3 className="text-[15px] font-bold text-foreground mb-1">{prodName}</h3>
              <p className="text-[13px] text-muted-foreground leading-relaxed mb-5">{shortProp}</p>
              <div className="flex gap-2">
                <button className="flex-1 bg-foreground text-background rounded-lg py-2 text-[13px] font-semibold">
                  {ctaText}
                </button>
                <button className="flex-1 border border-border rounded-lg py-2 text-[13px] font-medium text-muted-foreground">
                  Maybe Later
                </button>
              </div>
            </div>
          </div>
          <div className="bg-muted/50 px-4 py-2.5 text-[11px] text-muted-foreground">
            Modal dialog &middot; Triggered by user action &middot; Dismissible
          </div>
        </div>
      );

    case 'fullscreen-takeover':
      return (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="bg-gradient-to-br from-[#1a1a18] to-[#2d3a30] p-8 flex items-center justify-center min-h-[320px] relative">
            <button className="absolute top-4 right-4 text-white/40 hover:text-white text-xs border border-white/20 rounded-md px-2 py-1">
              Skip &rarr;
            </button>
            <div className="text-center max-w-lg">
              <div className="inline-flex items-center gap-1.5 bg-emerald-600/20 text-emerald-400 rounded-full px-3 py-1 text-[11px] font-semibold mb-4">
                New Feature
              </div>
              <h2 className="text-white text-2xl font-bold mb-3">{prodName}</h2>
              <p className="text-white/60 text-[14px] mb-6 leading-relaxed">{prop}</p>
              <button className="bg-white text-[#1a1a18] px-8 py-3 rounded-lg text-[14px] font-bold">
                {ctaText}
              </button>
            </div>
          </div>
          <div className="bg-muted/50 px-4 py-2.5 text-[11px] text-muted-foreground">
            Full-screen overlay &middot; Shown once per user &middot; Skippable
          </div>
        </div>
      );

    case 'nav-chip':
      return (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="flex">
            <div className="w-48 bg-[#1a1a18] p-4 min-h-[200px]">
              <div className="space-y-1">
                {['Home', 'Transactions', 'Cards', 'Bill Pay'].map((item) => (
                  <div key={item} className="flex items-center gap-2 px-3 py-2 rounded-md text-[12px] text-white/50">
                    <div className="w-3.5 h-3.5 rounded bg-white/10" />
                    {item}
                  </div>
                ))}
                <div className="flex items-center justify-between px-3 py-2 rounded-md text-[12px] text-white/80 bg-white/5">
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded bg-white/20" />
                    {prodName.replace('Ramp ', '')}
                  </div>
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-600 px-1 text-[9px] font-bold text-white">
                    New
                  </span>
                </div>
              </div>
            </div>
            <div className="flex-1 bg-background p-6 flex items-center justify-center">
              <p className="text-sm text-muted-foreground text-center">
                Badge appears in sidebar navigation
              </p>
            </div>
          </div>
          <div className="bg-muted/50 px-4 py-2.5 text-[11px] text-muted-foreground">
            Navigation badge &middot; Persistent until dismissed &middot; Subtle
          </div>
        </div>
      );

    case 'in-table-upsell':
      return (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="bg-background p-5">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 text-muted-foreground font-semibold">Transaction</th>
                  <th className="text-left py-2 text-muted-foreground font-semibold">Amount</th>
                  <th className="text-left py-2 text-muted-foreground font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <td className="py-2.5 text-foreground">AWS Services</td>
                  <td className="py-2.5 text-foreground">$4,230.00</td>
                  <td className="py-2.5"><span className="text-emerald-600 font-medium">Completed</span></td>
                </tr>
                <tr className="border-b border-border bg-emerald-50/50">
                  <td colSpan={3} className="py-3 px-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded bg-emerald-100 flex items-center justify-center">
                          <span className="text-emerald-700 text-[10px] font-bold">R</span>
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{shortProp.slice(0, 50)}...</p>
                        </div>
                      </div>
                      <button className="text-emerald-700 font-semibold hover:underline">{ctaText}</button>
                    </div>
                  </td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-2.5 text-foreground">Notion</td>
                  <td className="py-2.5 text-foreground">$1,280.00</td>
                  <td className="py-2.5"><span className="text-emerald-600 font-medium">Completed</span></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="bg-muted/50 px-4 py-2.5 text-[11px] text-muted-foreground">
            Inline table row &middot; Contextually placed &middot; Non-intrusive
          </div>
        </div>
      );

    case 'action-bar':
      return (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="bg-background p-5">
            <div className="rounded-lg bg-gradient-to-r from-emerald-50 to-emerald-100/50 border border-emerald-200 p-3.5 flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded bg-emerald-600 flex items-center justify-center">
                  <span className="text-white text-[10px] font-bold">R</span>
                </div>
                <p className="text-[13px] font-medium text-foreground">
                  {shortProp.slice(0, 60)}...
                </p>
              </div>
              <button className="shrink-0 bg-foreground text-background px-4 py-1.5 rounded-md text-[12px] font-semibold">
                {ctaText}
              </button>
            </div>
            <div className="space-y-2 opacity-30">
              <div className="h-3 w-40 bg-muted rounded" />
              <div className="h-8 w-full bg-muted rounded" />
              <div className="h-8 w-full bg-muted rounded" />
            </div>
          </div>
          <div className="bg-muted/50 px-4 py-2.5 text-[11px] text-muted-foreground">
            Action bar banner &middot; Above content area &middot; Dismissible
          </div>
        </div>
      );

    case 'feature-digest':
      return (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="bg-[#f5f5f0] p-6 flex items-center justify-center">
            <div className="bg-card rounded-lg border border-border shadow-sm max-w-sm w-full overflow-hidden">
              <div className="bg-[#1a1a18] px-5 py-4">
                <p className="text-white text-[13px] font-bold">Ramp Weekly Digest</p>
                <p className="text-white/50 text-[11px] mt-0.5">What&apos;s new this week</p>
              </div>
              <div className="p-4 space-y-3">
                <div className="rounded-lg border border-border p-3 bg-emerald-50/30">
                  <p className="text-[12px] font-bold text-foreground mb-1">New: {prodName}</p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">{shortProp}</p>
                  <p className="text-[11px] font-semibold text-emerald-700 mt-2">{ctaText} &rarr;</p>
                </div>
                <div className="rounded-lg border border-border border-dashed p-3 opacity-30">
                  <div className="h-2.5 w-24 bg-muted rounded" />
                  <div className="h-2 w-full bg-muted rounded mt-1.5" />
                </div>
              </div>
            </div>
          </div>
          <div className="bg-muted/50 px-4 py-2.5 text-[11px] text-muted-foreground">
            Feature digest email &middot; Weekly send &middot; All active users
          </div>
        </div>
      );

    case 'am-outreach':
      return (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="bg-[#f5f5f0] p-6 flex items-center justify-center">
            <div className="bg-card rounded-lg border border-border shadow-sm max-w-sm w-full p-5">
              <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-border">
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-[11px] font-bold text-emerald-700">
                  AM
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-foreground">Your Account Manager</p>
                  <p className="text-[10px] text-muted-foreground">am@ramp.com</p>
                </div>
              </div>
              <p className="text-[12px] text-foreground leading-relaxed mb-3">
                Hi there! I wanted to personally share that we&apos;ve just launched <strong>{prodName}</strong>.
              </p>
              <p className="text-[12px] text-muted-foreground leading-relaxed mb-4">{shortProp}</p>
              <p className="text-[12px] text-foreground">
                Would love to set up a quick walkthrough. <span className="text-emerald-700 font-semibold">{ctaText}</span>
              </p>
            </div>
          </div>
          <div className="bg-muted/50 px-4 py-2.5 text-[11px] text-muted-foreground">
            Personalized AM email &middot; Targeted accounts &middot; 1:1 format
          </div>
        </div>
      );

    default:
      return (
        <div className="rounded-xl border border-dashed border-border p-12 text-center">
          <p className="text-sm text-muted-foreground">Preview not available for this placement.</p>
        </div>
      );
  }
}

/* ─── Email Copy Editor ─── */

const AI_TEMPLATES = {
  'feature-digest': {
    subject: (product) => `New on Ramp: ${product} is here`,
    body: (product, valueProp, cta) =>
      `We're excited to introduce ${product}.\n\n${valueProp}\n\nGet started today — ${cta.toLowerCase()} from your Ramp dashboard.\n\nBest,\nThe Ramp Team`,
  },
  'am-outreach': {
    subject: (product) => `Quick note about ${product}`,
    body: (product, valueProp, cta) =>
      `Hi {{first_name}},\n\nI wanted to reach out personally about ${product}, which just launched for your account.\n\n${valueProp}\n\nWould love to set up a 15-minute walkthrough. Let me know if you have time this week.\n\nBest,\n{{am_name}}`,
  },
};

function EmailCopyEditor({ placement, copy, campaignData, onChange }) {
  const [regenerating, setRegenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  const { product, valueProp, cta } = campaignData || {};
  const template = AI_TEMPLATES[placement.id];
  const Icon = ICON_MAP[placement.icon] || Mail;

  const updateCopy = (field, value) => onChange({ ...copy, [field]: value });

  // Auto-generate AI copy on first render if empty
  React.useEffect(() => {
    if (hasInitialized || copy.subject || copy.body || copy.mode === 'request') return;
    setHasInitialized(true);
    if (!template) return;
    const generated = {
      ...copy,
      mode: 'write',
      subject: template.subject(product || 'your new feature'),
      body: template.body(product || 'your new feature', valueProp || 'This feature helps you work smarter.', cta || 'Learn More'),
      aiGenerated: true,
    };
    onChange(generated);
  }, [hasInitialized, copy, template, product, valueProp, cta, onChange]);

  const handleRegenerate = () => {
    if (!template) return;
    setRegenerating(true);
    setTimeout(() => {
      onChange({
        ...copy,
        mode: 'write',
        subject: template.subject(product || 'your new feature'),
        body: template.body(product || 'your new feature', valueProp || 'This feature helps you work smarter.', cta || 'Learn More'),
        aiGenerated: true,
      });
      setRegenerating(false);
    }, 800);
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-muted">
            <Icon className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div>
            <span className="text-[13px] font-semibold text-foreground">{placement.name}</span>
            {copy.mode !== 'request' && copy.aiGenerated && (
              <span className="ml-2 inline-flex items-center gap-1 text-[10px] font-medium text-purple-600 bg-purple-50 rounded-full px-1.5 py-0.5">
                <Sparkles className="h-2.5 w-2.5" />
                AI draft
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {copy.mode !== 'request' && (
            <>
              <button
                onClick={handleRegenerate}
                disabled={regenerating}
                className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {regenerating ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <RotateCcw className="h-3 w-3" />
                )}
                {regenerating ? 'Regenerating...' : 'Regenerate'}
              </button>
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <Eye className="h-3 w-3" />
                {showPreview ? 'Edit' : 'Preview'}
              </button>
            </>
          )}
          <button
            onClick={() => onChange({ ...copy, mode: copy.mode === 'request' ? 'write' : 'request' })}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
              copy.mode === 'request' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <SendIcon className="h-3 w-3" />
            Request Copy
          </button>
        </div>
      </div>

      {/* Content */}
      {copy.mode === 'request' ? (
        <div className="p-4">
          <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-4">
            <div className="flex items-start gap-3">
              <SendIcon className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-[13px] font-medium text-foreground mb-1">
                  Request custom copy from Lifecycle team
                </p>
                <p className="text-[12px] text-muted-foreground mb-3">
                  The lifecycle team will draft email copy tailored to this placement and audience.
                </p>
                <textarea
                  rows={3}
                  placeholder="Add context: tone, key points to hit, any restrictions..."
                  value={copy.requestNote || ''}
                  onChange={(e) => updateCopy('requestNote', e.target.value)}
                  className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-ring resize-none"
                />
              </div>
            </div>
          </div>
        </div>
      ) : showPreview && copy.body ? (
        <div className="p-4">
          <div className="rounded-lg border border-border bg-muted/20 p-4">
            <div className="rounded-lg bg-card border border-border overflow-hidden max-w-sm mx-auto">
              <div className="bg-[#1a1a18] px-4 py-3">
                <p className="text-white text-[12px] font-semibold">{copy.subject || 'Subject'}</p>
              </div>
              <div className="p-4">
                {copy.body.split('\n').map((line, i) => (
                  <p key={i} className={`text-[12px] leading-relaxed ${line ? 'text-foreground' : 'h-3'}`}>
                    {line || '\u00A0'}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 space-y-3">
          {/* Subject — inline editable */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
              Subject Line
            </label>
            <input
              type="text"
              value={copy.subject || ''}
              onChange={(e) => { updateCopy('subject', e.target.value); updateCopy('aiGenerated', false); }}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-ring"
            />
          </div>

          {/* Body — inline editable */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
              Body
            </label>
            <textarea
              rows={8}
              value={copy.body || ''}
              onChange={(e) => { updateCopy('body', e.target.value); updateCopy('aiGenerated', false); }}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-[13px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-ring resize-none font-mono"
            />
          </div>

          {/* Merge tag hints */}
          <div className="flex flex-wrap gap-1.5">
            <span className="text-[10px] text-muted-foreground mr-1 self-center">Insert:</span>
            {['{{first_name}}', '{{company}}', '{{am_name}}', '{{product_url}}'].map((tag) => (
              <button
                key={tag}
                onClick={() => updateCopy('body', (copy.body || '') + ' ' + tag)}
                className="rounded-md bg-muted/50 border border-border px-2 py-0.5 text-[10px] font-mono text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
