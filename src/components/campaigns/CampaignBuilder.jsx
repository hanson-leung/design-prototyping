import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { products } from '../../data/mockCampaigns';
import { audiences } from '../../data/mockAudiences';

const steps = ['Basics', 'Audience', 'Creative', 'Review'];

export default function CampaignBuilder() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [form, setForm] = useState({
    name: '',
    product: '',
    description: '',
    startDate: '',
    endDate: '',
    audienceId: '',
    headline: '',
    body: '',
    cta: '',
    tone: 'professional',
  });

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const selectedAudience = audiences.find((a) => a.id === form.audienceId);

  const canProceed = () => {
    switch (currentStep) {
      case 0: return form.name && form.product;
      case 1: return form.audienceId;
      case 2: return form.headline && form.body && form.cta;
      default: return true;
    }
  };

  const handleSubmit = () => {
    navigate('/campaigns');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <button
        onClick={() => navigate('/campaigns')}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft size={16} /> Back to Campaigns
      </button>

      <h1 className="text-2xl font-bold text-gray-900">Create Campaign</h1>

      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        {steps.map((step, i) => (
          <React.Fragment key={step}>
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  i < currentStep
                    ? 'bg-green-100 text-green-700'
                    : i === currentStep
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                {i < currentStep ? <Check size={16} /> : i + 1}
              </div>
              <span className={`text-sm ${i === currentStep ? 'font-medium text-gray-900' : 'text-gray-400'}`}>
                {step}
              </span>
            </div>
            {i < steps.length - 1 && <div className="flex-1 h-px bg-gray-200" />}
          </React.Fragment>
        ))}
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {currentStep === 0 && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Campaign Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                placeholder="e.g., Ramp Travel Upsell — Q1 2026"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Product</label>
              <div className="grid grid-cols-3 gap-2">
                {products.map((p) => (
                  <button
                    key={p}
                    onClick={() => update('product', p)}
                    className={`px-4 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                      form.product === p
                        ? 'border-gray-900 bg-gray-900 text-white'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                placeholder="Describe the campaign objective..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Start Date</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => update('startDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">End Date</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => update('endDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Audience Segment</label>
            <div className="space-y-2">
              {audiences.map((a) => (
                <button
                  key={a.id}
                  onClick={() => update('audienceId', a.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
                    form.audienceId === a.id
                      ? 'border-gray-900 bg-gray-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{a.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{a.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">{a.estimatedReach.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">est. reach</p>
                    </div>
                  </div>
                  {form.audienceId === a.id && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className="text-xs text-gray-500 mb-1.5">Targeting Rules:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {a.rules.map((r, i) => (
                          <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                            {r.field} {r.operator} {r.value}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-gray-900">Campaign Creative</h3>
              <button className="flex items-center gap-1.5 text-xs font-medium text-purple-600 hover:text-purple-700">
                <Sparkles size={14} /> Generate with AI
              </button>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tone</label>
              <div className="flex gap-2">
                {['professional', 'friendly', 'urgent'].map((t) => (
                  <button
                    key={t}
                    onClick={() => update('tone', t)}
                    className={`px-3 py-1.5 rounded-lg text-sm capitalize border transition-colors ${
                      form.tone === t
                        ? 'border-gray-900 bg-gray-900 text-white'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Headline</label>
              <input
                type="text"
                value={form.headline}
                onChange={(e) => update('headline', e.target.value)}
                placeholder="e.g., Save up to 30% on business travel"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Body Copy</label>
              <textarea
                value={form.body}
                onChange={(e) => update('body', e.target.value)}
                placeholder="Write the recommendation body text. Use {company_name}, {amount}, {product} for personalization."
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <p className="text-xs text-gray-400 mt-1">
                Available tokens: <code className="bg-gray-100 px-1 rounded">{'{company_name}'}</code>{' '}
                <code className="bg-gray-100 px-1 rounded">{'{amount}'}</code>{' '}
                <code className="bg-gray-100 px-1 rounded">{'{product}'}</code>
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Call to Action</label>
              <input
                type="text"
                value={form.cta}
                onChange={(e) => update('cta', e.target.value)}
                placeholder="e.g., Get Started"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Preview */}
            {(form.headline || form.body) && (
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <p className="text-[10px] uppercase text-gray-400 tracking-wider mb-3">Preview</p>
                <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm max-w-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 bg-green-100 rounded flex items-center justify-center">
                      <span className="text-green-700 text-[10px] font-bold">R</span>
                    </div>
                    <span className="text-[10px] font-medium text-gray-400 uppercase">Recommended for you</span>
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">{form.headline || 'Headline...'}</h4>
                  <p className="text-xs text-gray-600 mt-1">{form.body || 'Body copy...'}</p>
                  {form.cta && (
                    <button className="mt-3 text-xs font-medium text-white bg-gray-900 px-3 py-1.5 rounded-md">
                      {form.cta}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-5">
            <h3 className="font-medium text-gray-900">Review Campaign</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Name</p>
                  <p className="text-sm font-medium text-gray-900 mt-0.5">{form.name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Product</p>
                  <p className="text-sm text-gray-900 mt-0.5">{form.product}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Audience</p>
                  <p className="text-sm text-gray-900 mt-0.5">{selectedAudience?.name || '—'}</p>
                  {selectedAudience && (
                    <p className="text-xs text-gray-500">Est. reach: {selectedAudience.estimatedReach.toLocaleString()}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Schedule</p>
                  <p className="text-sm text-gray-900 mt-0.5">
                    {form.startDate || 'Not set'} — {form.endDate || 'Not set'}
                  </p>
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <p className="text-[10px] uppercase text-gray-400 tracking-wider mb-3">Creative Preview</p>
                <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 bg-green-100 rounded flex items-center justify-center">
                      <span className="text-green-700 text-[10px] font-bold">R</span>
                    </div>
                    <span className="text-[10px] font-medium text-gray-400 uppercase">Recommended for you</span>
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">{form.headline}</h4>
                  <p className="text-xs text-gray-600 mt-1">{form.body}</p>
                  <button className="mt-3 text-xs font-medium text-white bg-gray-900 px-3 py-1.5 rounded-md">
                    {form.cta}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
          disabled={currentStep === 0}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ArrowLeft size={16} /> Back
        </button>
        {currentStep < steps.length - 1 ? (
          <button
            onClick={() => setCurrentStep(currentStep + 1)}
            disabled={!canProceed()}
            className="flex items-center gap-2 bg-gray-900 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Continue <ArrowRight size={16} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 bg-green-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
          >
            <Check size={16} /> Create Campaign
          </button>
        )}
      </div>
    </div>
  );
}
