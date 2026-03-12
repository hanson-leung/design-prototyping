import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, Link } from 'react-router-dom';
import {
  Sparkles, Upload, FileText, Check, ChevronDown, ChevronUp, Pencil, X, Loader2,
  Target, Users, LayoutGrid, Mail, Zap, ArrowRight,
  AlertCircle, ClipboardList, Image, Link2, MessageCircle, Send,
  Monitor, PanelTop, Maximize, Table2, BadgeCheck, UserRound, MailIcon,
} from 'lucide-react';
import { useCampaigns } from '../../context/CampaignContext';
import { OBJECTIVES, PLACEMENTS } from '../../data/mockData';
import { useDevAction } from '../DevMode';
import PlacementSelector from './PlacementSelector';

const PROCESSING_STEPS = [
  { label: 'Scanning source materials…', duration: 1200 },
  { label: 'Extracting product context & value props…', duration: 1400 },
  { label: 'Identifying target audience signals…', duration: 1000 },
  { label: 'Matching optimal placements…', duration: 1100 },
  { label: 'Generating copy & creative…', duration: 1300 },
  { label: 'Estimating reach & building plan…', duration: 800 },
];

const CLARIFYING_QUESTIONS = [
  {
    question: "I noticed the PRD mentions both enterprise and mid-market segments. Which audience should we prioritize for this campaign?",
    options: ['Enterprise accounts', 'Mid-market accounts', 'Both equally'],
  },
  {
    question: "Should we lean into the cost-savings angle or the speed/efficiency angle for the value proposition?",
    options: ['Cost savings', 'Speed & efficiency', 'Let AI decide'],
  },
];

const GENERATED_CAMPAIGN = {
  objective: 'activation',
  recType: 'profit',
  name: 'Ramp Procurement Launch — Q1',
  valueProp: 'Centralize purchase requests and vendor management. Get full visibility into spend before it happens — eliminating rogue purchases and cutting procurement cycle times by 60%.',
  launchDate: (() => { const d = new Date(); d.setDate(d.getDate() + 14); return d.toISOString().split('T')[0]; })(),
  owner: 'Sarah Chen',
  audience: {
    roles: ['Admin', 'Finance Manager', 'Procurement Manager'],
    companySize: ['201–500 employees', '501–1,000 employees', '1,000+ employees'],
    industries: ['Technology', 'Financial Services', 'Professional Services'],
  },
  targeting: 'Accounts with active bill pay usage but no procurement module enabled. Monthly spend > $50K. Onboarded 90+ days ago.',
  matchedScopes: [
    { label: 'bill_pay.active = true', confidence: 0.95 },
    { label: 'procurement.enabled = false', confidence: 0.92 },
    { label: 'monthly_spend > $50K', confidence: 0.88 },
    { label: 'account_age > 90 days', confidence: 0.85 },
  ],
  placements: ['homepage-rec', 'upsell-modal', 'action-bar', 'feature-digest'],
  emailCopy: {
    subject: 'Stop rogue spend before it starts — meet Ramp Procurement',
    body: `Hi {{first_name}},\n\nYour team processes {{monthly_bills}} bills per month through Ramp — but purchase requests are still happening over Slack and email.\n\nRamp Procurement gives you a single place to manage vendor requests, approvals, and spend — before a dollar leaves the account.\n\nCompanies like yours have cut procurement cycle times by 60% and eliminated unauthorized purchases entirely.\n\nTake 5 minutes to see how it works →\n\nBest,\nThe Ramp Team`,
  },
  estimatedReach: 18400,
  confidence: 87,
};

// Placement icon mapping
const PLACEMENT_ICONS = {
  'login-billboard': Monitor,
  'homepage-rec': PanelTop,
  'upsell-modal': Maximize,
  'fullscreen-takeover': Maximize,
  'nav-chip': BadgeCheck,
  'in-table-upsell': Table2,
  'action-bar': PanelTop,
  'feature-digest': MailIcon,
  'am-outreach': UserRound,
};

export default function AutoCampaign() {
  const navigate = useNavigate();
  const { addCampaign } = useCampaigns();
  const [phase, setPhase] = useState('sources'); // sources | processing | clarify | review
  const [braindump, setBraindump] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [processingStep, setProcessingStep] = useState(0);
  const [campaign, setCampaign] = useState(null);
  const [expandedSections, setExpandedSections] = useState({
    details: true, audience: true, targeting: true, placements: true, email: true,
  });
  const [editingField, setEditingField] = useState(null);
  const [activePreviewPlacement, setActivePreviewPlacement] = useState('homepage-rec');

  // Clarifying questions state
  const [questions, setQuestions] = useState(CLARIFYING_QUESTIONS);
  const [answers, setAnswers] = useState({});
  const [customAnswer, setCustomAnswer] = useState('');
  const [activeQuestion, setActiveQuestion] = useState(0);

  const fileInputRef = useRef(null);
  const dropRef = useRef(null);

  const devFillSources = () => {
    setBraindump(`https://figma.com/design/abc123/Procurement-Launch
https://notion.so/ramp/Procurement-PRD-2024
#procurement-launch channel has context on positioning
Target finance teams at mid-market companies, need this live in 2 weeks.
Value prop: centralize purchase requests, eliminate rogue spend.`);
    setAttachments([
      { id: 'att-1', name: 'procurement-mockup.png', type: 'image', size: '2.4 MB' },
      { id: 'att-2', name: 'launch-brief.pdf', type: 'file', size: '840 KB' },
    ]);
  };

  useDevAction(() => {
    if (phase === 'sources') devFillSources();
  });

  // Processing simulation
  useEffect(() => {
    if (phase !== 'processing') return;
    let step = 0;
    setProcessingStep(0);
    const runStep = () => {
      if (step >= PROCESSING_STEPS.length) {
        // Go to clarifying questions phase
        setPhase('clarify');
        return;
      }
      setProcessingStep(step);
      setTimeout(() => {
        step++;
        runStep();
      }, PROCESSING_STEPS[step].duration);
    };
    runStep();
  }, [phase]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    const newAttachments = files.map((f) => ({
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: f.name,
      type: f.type.startsWith('image/') ? 'image' : 'file',
      size: f.size > 1048576 ? `${(f.size / 1048576).toFixed(1)} MB` : `${Math.round(f.size / 1024)} KB`,
    }));
    setAttachments((prev) => [...prev, ...newAttachments]);
  }, []);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    const newAttachments = files.map((f) => ({
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: f.name,
      type: f.type.startsWith('image/') ? 'image' : 'file',
      size: f.size > 1048576 ? `${(f.size / 1048576).toFixed(1)} MB` : `${Math.round(f.size / 1024)} KB`,
    }));
    setAttachments((prev) => [...prev, ...newAttachments]);
  };

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const canProcess = braindump.trim().length > 0 || attachments.length > 0;

  const handleAnswerQuestion = (questionIdx, answer) => {
    setAnswers((prev) => ({ ...prev, [questionIdx]: answer }));
    if (questionIdx < questions.length - 1) {
      setActiveQuestion(questionIdx + 1);
    }
  };

  const handleFinishClarify = () => {
    setCampaign({ ...GENERATED_CAMPAIGN });
    setPhase('review');
  };

  const handleSubmit = () => {
    if (!campaign) return;
    const newCampaign = addCampaign({
      name: campaign.name,
      product: 'Ramp Procurement',
      valueProp: campaign.valueProp,
      cta: 'Explore Procurement',
      audiences: campaign.audience.roles,
      launchDate: campaign.launchDate,
      owner: campaign.owner,
      placements: campaign.placements,
    });
    navigate(`/campaigns/${newCampaign.id}`);
  };

  const toggleSection = (key) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allPlacements = [...PLACEMENTS.global, ...PLACEMENTS.contextual, ...PLACEMENTS.email];

  // Phase: Sources (braindump)
  if (phase === 'sources') {
    return (
      <div className="animate-fade-in max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-[12px] font-semibold text-primary mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Campaign Builder
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Create a campaign in seconds
          </h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
            Dump your links, notes, screenshots — anything. We'll figure out the rest.
          </p>
        </div>

        {/* Braindump textarea */}
        <div
          ref={dropRef}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="rounded-xl border-2 border-dashed border-border bg-card p-1 mb-4 transition-colors hover:border-primary/30 focus-within:border-primary/40"
        >
          <textarea
            value={braindump}
            onChange={(e) => setBraindump(e.target.value)}
            rows={8}
            placeholder={"Paste links, notes, context — anything goes.\n\ne.g.\nhttps://figma.com/design/abc123/Campaign-Mocks\nhttps://notion.so/ramp/Launch-PRD\n#slack-channel for positioning context\nTarget mid-market finance teams, launch before Q2 close\nLead with cost-savings angle, avoid fullscreen takeover..."}
            className="w-full rounded-lg bg-transparent px-4 py-3 text-sm placeholder:text-muted-foreground/40 focus:outline-none resize-none"
          />

          {/* Attachments */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 px-3 pb-3">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="inline-flex items-center gap-2 rounded-lg bg-muted px-3 py-1.5 text-[12px]"
                >
                  {att.type === 'image' ? (
                    <Image className="h-3.5 w-3.5 text-purple-500" />
                  ) : (
                    <FileText className="h-3.5 w-3.5 text-blue-500" />
                  )}
                  <span className="font-medium text-foreground">{att.name}</span>
                  <span className="text-muted-foreground">{att.size}</span>
                  <button
                    onClick={() => removeAttachment(att.id)}
                    className="text-muted-foreground/50 hover:text-foreground ml-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Bottom bar */}
          <div className="flex items-center justify-between px-3 pb-3">
            <div className="flex items-center gap-1">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFileSelect}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              >
                <Upload className="h-3.5 w-3.5" />
                Attach files
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              >
                <Image className="h-3.5 w-3.5" />
                Screenshots
              </button>
            </div>
            <span className="text-[10px] text-muted-foreground/50">
              Drop files anywhere
            </span>
          </div>
        </div>

        {/* Generate button */}
        <div className="flex justify-center mt-6">
          <button
            disabled={!canProcess}
            onClick={() => setPhase('processing')}
            className={`inline-flex items-center gap-2.5 rounded-xl px-8 py-3 text-[14px] font-semibold transition-all ${
              canProcess
                ? 'bg-foreground text-background hover:opacity-90 active:scale-[0.98] shadow-lg shadow-foreground/10'
                : 'bg-muted text-muted-foreground cursor-not-allowed'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Generate Campaign
          </button>
        </div>

        {/* Manual escape hatch */}
        <div className="mt-10 text-center">
          <Link
            to="/campaigns/new/manual"
            className="inline-flex items-center gap-2 text-[12px] text-muted-foreground/60 hover:text-muted-foreground transition-colors"
          >
            <ClipboardList className="h-3.5 w-3.5" />
            Prefer to fill in everything yourself? Create manually
          </Link>
        </div>
      </div>
    );
  }

  // Phase: Processing
  if (phase === 'processing') {
    return (
      <div className="animate-fade-in flex items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-md">
          <div className="relative inline-flex mb-8">
            <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-8 w-8 text-primary animate-pulse" />
            </div>
            <div className="absolute -inset-2 rounded-3xl border border-primary/20 animate-ping opacity-20" />
          </div>

          <h2 className="text-lg font-bold text-foreground mb-2">Building your campaign…</h2>
          <p className="text-sm text-muted-foreground mb-8">
            Analyzing your source materials
          </p>

          <div className="space-y-2.5 text-left">
            {PROCESSING_STEPS.map((step, i) => (
              <div
                key={i}
                className={`flex items-center gap-3 rounded-lg px-4 py-2.5 transition-all duration-300 ${
                  i < processingStep
                    ? 'bg-emerald-50 border border-emerald-200'
                    : i === processingStep
                    ? 'bg-primary/5 border border-primary/20'
                    : 'bg-muted/30 border border-transparent'
                }`}
              >
                {i < processingStep ? (
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                ) : i === processingStep ? (
                  <Loader2 className="h-4 w-4 text-primary animate-spin shrink-0" />
                ) : (
                  <div className="h-4 w-4 rounded-full border border-muted-foreground/20 shrink-0" />
                )}
                <span
                  className={`text-[13px] font-medium ${
                    i < processingStep
                      ? 'text-emerald-700'
                      : i === processingStep
                      ? 'text-foreground'
                      : 'text-muted-foreground/50'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Phase: Clarifying questions
  if (phase === 'clarify') {
    const allAnswered = Object.keys(answers).length >= questions.length;

    return (
      <div className="animate-fade-in max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-semibold text-amber-700 mb-4">
            <MessageCircle className="h-3.5 w-3.5" />
            Quick questions before we finalize
          </div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            A couple things to clarify
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We extracted a lot from your materials but need your input on a few decisions.
          </p>
        </div>

        <div className="space-y-4">
          {questions.map((q, idx) => {
            const isActive = idx === activeQuestion;
            const isAnswered = answers[idx] !== undefined;

            return (
              <div
                key={idx}
                className={`rounded-xl border transition-all ${
                  isAnswered
                    ? 'border-emerald-200 bg-emerald-50/30'
                    : isActive
                    ? 'border-primary/30 bg-card shadow-sm'
                    : 'border-border bg-card opacity-50'
                }`}
              >
                <div className="p-5">
                  <div className="flex items-start gap-3">
                    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      isAnswered ? 'bg-emerald-100' : 'bg-primary/10'
                    }`}>
                      {isAnswered ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-[13px] font-medium text-foreground mb-3">{q.question}</p>
                      <div className="flex flex-wrap gap-2">
                        {q.options.map((opt) => (
                          <button
                            key={opt}
                            onClick={() => handleAnswerQuestion(idx, opt)}
                            className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition-all ${
                              answers[idx] === opt
                                ? 'bg-foreground text-background'
                                : 'bg-muted text-foreground hover:bg-accent border border-border'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {isActive && (
                        <div className="mt-3 flex items-center gap-2">
                          <input
                            type="text"
                            value={customAnswer}
                            onChange={(e) => setCustomAnswer(e.target.value)}
                            placeholder="Or type your own answer…"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && customAnswer.trim()) {
                                handleAnswerQuestion(idx, customAnswer.trim());
                                setCustomAnswer('');
                              }
                            }}
                            className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-[12px] placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/20"
                          />
                          <button
                            onClick={() => {
                              if (customAnswer.trim()) {
                                handleAnswerQuestion(idx, customAnswer.trim());
                                setCustomAnswer('');
                              }
                            }}
                            className="rounded-lg bg-muted p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <Send className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between mt-8">
          <button
            onClick={() => { setPhase('sources'); }}
            className="text-[13px] text-muted-foreground hover:text-foreground transition-colors"
          >
            Back to sources
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={handleFinishClarify}
              className="text-[12px] text-muted-foreground hover:text-foreground transition-colors"
            >
              Skip remaining
            </button>
            <button
              onClick={handleFinishClarify}
              disabled={!allAnswered}
              className={`inline-flex items-center gap-2 rounded-lg px-6 py-2.5 text-[13px] font-semibold transition-all ${
                allAnswered
                  ? 'bg-foreground text-background hover:opacity-90 active:scale-[0.98]'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              Finalize Campaign
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Phase: Review (split-screen: fields left, preview right)
  if (phase === 'review' && campaign) {
    const objective = OBJECTIVES.find((o) => o.id === campaign.objective);
    const selectedPlacements = campaign.placements.map((id) => allPlacements.find((p) => p.id === id)).filter(Boolean);
    const previewPlacement = allPlacements.find((p) => p.id === activePreviewPlacement);
    const mainEl = document.querySelector('main');

    if (!mainEl) return null;

    return createPortal(
      <div className="animate-fade-in flex h-full absolute inset-0">
        {/* Left panel: scrollable fields */}
        <div className="flex-1 overflow-y-auto px-8 py-6 border-r border-border">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-semibold text-emerald-700 mb-3">
                <Check className="h-3 w-3" />
                Campaign generated — review & edit
              </div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                {campaign.name}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {campaign.confidence}% confidence · {campaign.estimatedReach.toLocaleString()} est. reach
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => { setPhase('sources'); setCampaign(null); }}
                className="rounded-lg border border-border px-3 py-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Start Over
              </button>
              <button
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-1.5 text-[12px] font-semibold text-background hover:opacity-90 active:scale-[0.98] transition-all"
              >
                Create Campaign
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-3 max-w-2xl">
            {/* Campaign Details */}
            <ReviewSection
              title="Campaign Details"
              icon={Target}
              expanded={expandedSections.details}
              onToggle={() => toggleSection('details')}
            >
              <div className="grid grid-cols-2 gap-4">
                <EditableField
                  label="Campaign Name"
                  value={campaign.name}
                  onSave={(v) => setCampaign((c) => ({ ...c, name: v }))}
                />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Objective</p>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold bg-${objective?.color}-50 text-${objective?.color}-700 border border-${objective?.color}-200`}>
                      {objective?.label}
                    </span>
                  </div>
                </div>
                <div className="col-span-2">
                  <EditableField
                    label="Value Proposition"
                    value={campaign.valueProp}
                    multiline
                    onSave={(v) => setCampaign((c) => ({ ...c, valueProp: v }))}
                  />
                </div>
                <EditableField
                  label="Launch Date"
                  value={campaign.launchDate}
                  type="date"
                  onSave={(v) => setCampaign((c) => ({ ...c, launchDate: v }))}
                />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Est. Reach</p>
                  <p className="text-sm font-mono text-foreground">{campaign.estimatedReach.toLocaleString()} accounts</p>
                </div>
              </div>
            </ReviewSection>

            {/* Audience */}
            <ReviewSection
              title="Target Audience"
              icon={Users}
              expanded={expandedSections.audience}
              onToggle={() => toggleSection('audience')}
              badge={`${campaign.estimatedReach.toLocaleString()} accounts`}
            >
              <div className="space-y-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Roles</p>
                  <div className="flex flex-wrap gap-1.5">
                    {campaign.audience.roles.map((r) => (
                      <span key={r} className="inline-flex items-center rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 text-[11px] font-medium text-blue-700">{r}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Company Size</p>
                  <div className="flex flex-wrap gap-1.5">
                    {campaign.audience.companySize.map((s) => (
                      <span key={s} className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">{s}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Industries</p>
                  <div className="flex flex-wrap gap-1.5">
                    {campaign.audience.industries.map((ind) => (
                      <span key={ind} className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">{ind}</span>
                    ))}
                  </div>
                </div>
              </div>
            </ReviewSection>

            {/* Targeting */}
            <ReviewSection
              title="Targeting Rules"
              icon={Target}
              expanded={expandedSections.targeting}
              onToggle={() => toggleSection('targeting')}
              badge={`${campaign.matchedScopes.length} scopes`}
            >
              <div>
                <EditableField
                  label="Natural Language Query"
                  value={campaign.targeting}
                  multiline
                  onSave={(v) => setCampaign((c) => ({ ...c, targeting: v }))}
                />
                <div className="mt-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">Matched Scopes</p>
                  <div className="space-y-1.5">
                    {campaign.matchedScopes.map((scope, i) => (
                      <div key={i} className="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-2">
                        <code className="text-[11px] font-mono text-foreground flex-1">{scope.label}</code>
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full ${scope.confidence >= 0.9 ? 'bg-emerald-500' : scope.confidence >= 0.8 ? 'bg-amber-500' : 'bg-red-400'}`}
                              style={{ width: `${scope.confidence * 100}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-mono text-muted-foreground w-8 text-right">
                            {Math.round(scope.confidence * 100)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ReviewSection>

            {/* Placements selector */}
            <PlacementSelector
              selected={campaign.placements}
              onToggle={(id) => {
                const isSelected = campaign.placements.includes(id);
                setCampaign((c) => ({
                  ...c,
                  placements: isSelected
                    ? c.placements.filter((p) => p !== id)
                    : [...c.placements, id],
                }));
                if (!isSelected) setActivePreviewPlacement(id);
              }}
              campaignData={{
                name: campaign.name,
                product: 'Ramp Procurement',
                valueProp: campaign.valueProp,
                cta: 'Explore Procurement',
              }}
              emailCopy={campaign.placementEmailCopy || {}}
              onEmailCopyChange={(placementId, copyData) =>
                setCampaign((c) => ({
                  ...c,
                  placementEmailCopy: { ...(c.placementEmailCopy || {}), [placementId]: copyData },
                }))
              }
            />
          </div>
        </div>

        {/* Right panel: fixed preview pane */}
        <div className="w-[440px] shrink-0 flex flex-col bg-muted/20">
          {/* Placement toggle bar */}
          <div className="px-4 py-3 border-b border-border bg-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Preview</span>
              <span className="text-[10px] text-muted-foreground">{selectedPlacements.length} placements</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedPlacements.map((p) => {
                const PlacementIcon = PLACEMENT_ICONS[p.id] || LayoutGrid;
                const isActive = activePreviewPlacement === p.id;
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
                <PlacementPreview
                  placementId={activePreviewPlacement}
                  campaign={campaign}
                  placement={previewPlacement}
                />
              </div>
            </div>

            {/* Placement meta */}
            {previewPlacement && (
              <div className="mt-6 rounded-lg border border-border bg-card p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-semibold text-foreground">{previewPlacement.name}</span>
                  <button
                    onClick={() => {
                      setCampaign((c) => ({
                        ...c,
                        placements: c.placements.filter((id) => id !== previewPlacement.id),
                      }));
                      const remaining = selectedPlacements.filter((p) => p.id !== previewPlacement.id);
                      if (remaining.length > 0) setActivePreviewPlacement(remaining[0].id);
                    }}
                    className="text-[10px] text-red-500 hover:text-red-700 font-medium transition-colors"
                  >
                    Remove
                  </button>
                </div>
                <p className="text-[10px] text-muted-foreground">{previewPlacement.description}</p>
                <p className="text-[10px] font-mono text-primary mt-1">{previewPlacement.reach}</p>
              </div>
            )}
          </div>
        </div>
      </div>,
      mainEl
    );
  }

  return null;
}

// Live placement preview mockups
function PlacementPreview({ placementId, campaign, placement }) {
  if (!campaign || !placement) return null;

  if (placementId === 'homepage-rec') {
    return (
      <div className="space-y-3">
        {/* Mock Ramp homepage card */}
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
          <h3 className="text-[13px] font-bold text-foreground mb-1">{campaign.name}</h3>
          <p className="text-[11px] text-muted-foreground leading-relaxed mb-3">
            {campaign.valueProp.length > 120 ? campaign.valueProp.slice(0, 120) + '…' : campaign.valueProp}
          </p>
          <button className="w-full rounded-md bg-foreground py-2 text-[11px] font-semibold text-background">
            Explore Procurement →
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
            <h3 className="text-[14px] font-bold text-foreground mb-1">{campaign.name}</h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed mb-4">
              {campaign.valueProp.length > 100 ? campaign.valueProp.slice(0, 100) + '…' : campaign.valueProp}
            </p>
            <button className="w-full rounded-md bg-foreground py-2 text-[11px] font-semibold text-background mb-2">
              Get Started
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
              <span className="font-semibold">{campaign.name}:</span>{' '}
              {campaign.valueProp.length > 80 ? campaign.valueProp.slice(0, 80) + '…' : campaign.valueProp}
            </p>
            <button className="shrink-0 rounded-md bg-blue-600 px-3 py-1 text-[10px] font-semibold text-white">
              Learn More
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
            <span className="text-[11px] font-semibold text-foreground">Ramp</span>
          </div>
          <p className="text-[12px] font-bold text-foreground mb-1">{campaign.emailCopy.subject}</p>
          <p className="text-[10px] text-muted-foreground leading-relaxed whitespace-pre-line">
            {campaign.emailCopy.body.slice(0, 200)}…
          </p>
          <div className="mt-3 pt-3 border-t border-border">
            <button className="rounded-md bg-foreground px-4 py-1.5 text-[10px] font-semibold text-background">
              Learn More →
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
          <h3 className="text-[15px] font-bold text-foreground mb-2">{campaign.name}</h3>
          <p className="text-[11px] text-muted-foreground leading-relaxed mb-4 max-w-[240px] mx-auto">
            {campaign.valueProp.length > 100 ? campaign.valueProp.slice(0, 100) + '…' : campaign.valueProp}
          </p>
          <button className="rounded-md bg-foreground px-6 py-2 text-[11px] font-semibold text-background">
            Explore →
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
          <h3 className="text-[15px] font-bold text-background mb-2">{campaign.name}</h3>
          <p className="text-[11px] text-background/70 leading-relaxed mb-4">
            {campaign.valueProp.length > 100 ? campaign.valueProp.slice(0, 100) + '…' : campaign.valueProp}
          </p>
          <button className="rounded-md bg-background px-6 py-2 text-[11px] font-semibold text-foreground">
            Get Started
          </button>
          <p className="text-[10px] text-background/40 mt-3 cursor-pointer">Dismiss</p>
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
              Procurement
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
                  {campaign.valueProp.length > 60 ? campaign.valueProp.slice(0, 60) + '…' : campaign.valueProp}
                </span>
              </div>
              <button className="mt-1 text-[9px] font-semibold text-emerald-600 hover:underline">Learn more →</button>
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

  // Fallback
  return (
    <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
      <p className="text-[12px] text-muted-foreground">Preview for {placement.name}</p>
    </div>
  );
}

function ReviewSection({ title, icon: Icon, expanded, onToggle, badge, children }) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <button
        onClick={onToggle}
        className="flex items-center gap-3 w-full px-5 py-3.5 text-left hover:bg-accent/30 transition-colors"
      >
        <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className="text-[13px] font-semibold text-foreground flex-1">{title}</span>
        {badge && (
          <span className="text-[10px] font-semibold font-mono text-primary bg-primary/10 rounded-full px-2 py-0.5">
            {badge}
          </span>
        )}
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
        )}
      </button>
      {expanded && <div className="px-5 pb-4 pt-1">{children}</div>}
    </div>
  );
}

function EditableField({ label, value, onSave, multiline, type = 'text' }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const save = () => {
    onSave(draft);
    setEditing(false);
  };

  const cancel = () => {
    setDraft(value);
    setEditing(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="text-muted-foreground/50 hover:text-foreground transition-colors"
          >
            <Pencil className="h-3 w-3" />
          </button>
        )}
      </div>
      {editing ? (
        <div>
          {multiline ? (
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={4}
              className="w-full rounded-md border border-ring bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/20 resize-none"
              autoFocus
            />
          ) : (
            <input
              type={type}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-full rounded-md border border-ring bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring/20"
              autoFocus
            />
          )}
          <div className="flex items-center gap-1.5 mt-1.5">
            <button
              onClick={save}
              className="rounded-md bg-foreground px-2.5 py-1 text-[11px] font-medium text-background hover:opacity-90"
            >
              Save
            </button>
            <button
              onClick={cancel}
              className="rounded-md px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className={`text-sm text-foreground ${multiline ? 'whitespace-pre-wrap' : ''}`}>{value}</p>
      )}
    </div>
  );
}
