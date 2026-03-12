import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, GitBranch, Sparkles, Check, Target, Users, LayoutGrid,
  Mail, Loader2, ArrowRight,
} from 'lucide-react';
import { useCampaigns } from '../../context/CampaignContext';
import { OBJECTIVES, PLACEMENTS } from '../../data/mockData';

const ALL_PLACEMENTS = [...PLACEMENTS.global, ...PLACEMENTS.contextual, ...PLACEMENTS.email];

const PROCESSING_STEPS = [
  'Analyzing original campaign…',
  'Applying requested changes…',
  'Optimizing targeting & placements…',
  'Generating variant…',
];

export default function ForkCampaign() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { campaigns, forkCampaign } = useCampaigns();
  const campaign = campaigns.find((c) => c.id === id);

  const [changePrompt, setChangePrompt] = useState('');
  const [phase, setPhase] = useState('prompt'); // prompt | processing | review
  const [processingStep, setProcessingStep] = useState(0);
  const [generatedOverrides, setGeneratedOverrides] = useState(null);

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

  const objective = OBJECTIVES.find((o) => o.id === campaign.objective);
  const selectedPlacements = (campaign.placements || []).map((pid) => ALL_PLACEMENTS.find((p) => p.id === pid)).filter(Boolean);

  const handleGenerate = () => {
    setPhase('processing');
    let step = 0;
    setProcessingStep(0);
    const runStep = () => {
      if (step >= PROCESSING_STEPS.length) {
        // Simulate AI generating changes based on the prompt
        const overrides = simulateChanges(campaign, changePrompt);
        setGeneratedOverrides(overrides);
        setPhase('review');
        return;
      }
      setProcessingStep(step);
      setTimeout(() => { step++; runStep(); }, 800 + Math.random() * 400);
    };
    runStep();
  };

  const handleCreate = () => {
    forkCampaign(campaign.id, generatedOverrides || {});
    navigate('/campaigns');
  };

  // Prompt phase
  if (phase === 'prompt') {
    return (
      <div className="animate-fade-in max-w-3xl mx-auto">
        <button
          onClick={() => navigate(`/campaigns/${id}`)}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to campaign
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100">
            <GitBranch className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">Fork as Test</h1>
            <p className="text-sm text-muted-foreground">Creating a variant of <span className="font-medium text-foreground">{campaign.name}</span></p>
          </div>
        </div>

        {/* Original campaign summary */}
        <div className="rounded-xl border border-border bg-card p-5 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground bg-muted rounded-full px-2 py-0.5">Original — Variant A</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <SummaryField label="Campaign" value={campaign.name} />
            <SummaryField label="Objective" value={objective?.label || '—'} />
            <SummaryField label="Value Proposition" value={campaign.valueProp} full />
            <SummaryField label="Audiences" value={(campaign.audiences || []).join(', ') || '—'} />
            <SummaryField label="Launch" value={campaign.launchDate ? new Date(campaign.launchDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'} />
          </div>

          {selectedPlacements.length > 0 && (
            <div className="mt-4 pt-3 border-t border-border">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">Placements</p>
              <div className="flex flex-wrap gap-1.5">
                {selectedPlacements.map((p) => (
                  <span key={p.id} className="inline-flex rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">{p.name}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* What to change */}
        <div className="rounded-xl border-2 border-dashed border-purple-200 bg-purple-50/30 p-5 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-purple-500" />
            <span className="text-[13px] font-semibold text-foreground">What do you want to test?</span>
          </div>
          <textarea
            value={changePrompt}
            onChange={(e) => setChangePrompt(e.target.value)}
            rows={4}
            placeholder="Describe what you want to change in this variant. e.g.&#10;&#10;• Try a more aggressive CTA focused on cost savings&#10;• Target SMB accounts instead of enterprise&#10;• Use fullscreen takeover instead of homepage rec&#10;• Test shorter, punchier value prop"
            className="w-full rounded-lg border border-purple-200 bg-white px-4 py-3 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-purple-300/30 focus:border-purple-300 resize-none"
          />
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(`/campaigns/${id}`)}
            className="text-[13px] text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            disabled={!changePrompt.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-foreground px-6 py-2.5 text-[13px] font-semibold text-background hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Sparkles className="h-4 w-4" />
            Generate Variant
          </button>
        </div>
      </div>
    );
  }

  // Processing phase
  if (phase === 'processing') {
    return (
      <div className="animate-fade-in flex items-center justify-center min-h-[50vh]">
        <div className="text-center max-w-sm">
          <div className="relative inline-flex mb-6">
            <div className="h-16 w-16 rounded-2xl bg-purple-100 flex items-center justify-center">
              <GitBranch className="h-7 w-7 text-purple-600 animate-pulse" />
            </div>
          </div>
          <h2 className="text-lg font-bold text-foreground mb-2">Generating variant…</h2>
          <p className="text-sm text-muted-foreground mb-6">Applying your changes to create Test B</p>
          <div className="space-y-2 text-left">
            {PROCESSING_STEPS.map((label, i) => (
              <div
                key={i}
                className={`flex items-center gap-3 rounded-lg px-4 py-2 transition-all duration-300 ${
                  i < processingStep ? 'bg-emerald-50 border border-emerald-200'
                    : i === processingStep ? 'bg-purple-50 border border-purple-200'
                    : 'bg-muted/30 border border-transparent'
                }`}
              >
                {i < processingStep ? (
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                ) : i === processingStep ? (
                  <Loader2 className="h-4 w-4 text-purple-500 animate-spin shrink-0" />
                ) : (
                  <div className="h-4 w-4 rounded-full border border-muted-foreground/20 shrink-0" />
                )}
                <span className={`text-[13px] font-medium ${
                  i < processingStep ? 'text-emerald-700' : i === processingStep ? 'text-foreground' : 'text-muted-foreground/50'
                }`}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Review phase
  if (phase === 'review' && generatedOverrides) {
    const merged = { ...campaign, ...generatedOverrides };
    const mergedPlacements = (merged.placements || []).map((pid) => ALL_PLACEMENTS.find((p) => p.id === pid)).filter(Boolean);
    const changedFields = Object.keys(generatedOverrides);

    return (
      <div className="animate-fade-in max-w-3xl mx-auto">
        <button
          onClick={() => setPhase('prompt')}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to edit
        </button>

        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-purple-50 border border-purple-200 px-3 py-1 text-[11px] font-semibold text-purple-700 mb-3">
              <GitBranch className="h-3 w-3" />
              Variant B — Review changes
            </div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">{merged.name}</h1>
          </div>
          <button
            onClick={handleCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-foreground px-5 py-2 text-[13px] font-semibold text-background hover:opacity-90 active:scale-[0.98] transition-all"
          >
            Create Variant
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Side by side diff */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="rounded-xl border border-border bg-card p-4">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground bg-muted rounded-full px-2 py-0.5">Original A</span>
            <div className="mt-3 space-y-2.5">
              <DiffField label="Value Prop" value={campaign.valueProp} changed={changedFields.includes('valueProp')} />
              <DiffField label="Audiences" value={(campaign.audiences || []).join(', ')} changed={changedFields.includes('audiences')} />
              <DiffField label="Placements" value={selectedPlacements.map((p) => p.name).join(', ')} changed={changedFields.includes('placements')} />
            </div>
          </div>
          <div className="rounded-xl border-2 border-purple-200 bg-purple-50/20 p-4">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-700 bg-purple-100 rounded-full px-2 py-0.5">Variant B</span>
            <div className="mt-3 space-y-2.5">
              <DiffField label="Value Prop" value={merged.valueProp} changed={changedFields.includes('valueProp')} isNew />
              <DiffField label="Audiences" value={(merged.audiences || []).join(', ')} changed={changedFields.includes('audiences')} isNew />
              <DiffField label="Placements" value={mergedPlacements.map((p) => p.name).join(', ')} changed={changedFields.includes('placements')} isNew />
            </div>
          </div>
        </div>

        {/* What was changed */}
        <div className="rounded-xl border border-border bg-card p-4 mb-6">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">Changes applied</p>
          <p className="text-[13px] text-foreground leading-relaxed">{changePrompt}</p>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border">
          <button
            onClick={() => setPhase('prompt')}
            className="text-[13px] text-muted-foreground hover:text-foreground transition-colors"
          >
            Edit changes
          </button>
          <button
            onClick={handleCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-foreground px-6 py-2.5 text-[13px] font-semibold text-background hover:opacity-90 active:scale-[0.98] transition-all"
          >
            Create Variant
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}

function SummaryField({ label, value, full }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-0.5">{label}</p>
      <p className="text-[13px] text-foreground">{value}</p>
    </div>
  );
}

function DiffField({ label, value, changed, isNew }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-0.5">{label}</p>
      <p className={`text-[12px] leading-relaxed ${
        changed
          ? isNew ? 'text-purple-700 font-medium' : 'text-muted-foreground line-through'
          : 'text-foreground'
      }`}>{value}</p>
    </div>
  );
}

// Simulate AI changes based on the prompt
function simulateChanges(campaign, prompt) {
  const lower = prompt.toLowerCase();
  const overrides = {};

  if (lower.includes('smb') || lower.includes('small')) {
    overrides.audiences = ['SMB', 'New Users'];
  }
  if (lower.includes('enterprise')) {
    overrides.audiences = ['Enterprise', 'Mid-Market'];
  }
  if (lower.includes('cost') || lower.includes('saving') || lower.includes('aggressive')) {
    overrides.valueProp = `Save up to 40% on ${campaign.product || 'operations'}. Companies switching see an average $120K reduction in annual spend within 90 days. Start saving today.`;
  }
  if (lower.includes('short') || lower.includes('punch')) {
    overrides.valueProp = `${campaign.product || 'This feature'}: faster, cheaper, better. See results in 48 hours.`;
  }
  if (lower.includes('fullscreen') || lower.includes('takeover')) {
    overrides.placements = ['fullscreen-takeover', ...(campaign.placements || []).filter((p) => p !== 'homepage-rec')];
  }
  if (lower.includes('email') || lower.includes('outreach')) {
    overrides.placements = [...new Set([...(campaign.placements || []), 'feature-digest', 'am-outreach'])];
  }

  // Always change something so the diff is visible
  if (Object.keys(overrides).length === 0) {
    overrides.valueProp = campaign.valueProp + ' — optimized for higher conversion with streamlined messaging.';
  }

  return overrides;
}
