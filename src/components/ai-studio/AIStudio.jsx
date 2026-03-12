import React, { useState } from 'react';
import { Sparkles, RefreshCw, Save, Copy, Check } from 'lucide-react';
import { products } from '../../data/mockCampaigns';
import { audiences } from '../../data/mockAudiences';

const generatedVariants = {
  Travel: [
    {
      tone: 'professional',
      headline: 'Save up to 30% on business travel',
      body: 'Your team spent {amount} on travel last quarter outside Ramp. Book through Ramp Travel for negotiated rates, automatic policy compliance, and real-time visibility into every trip.',
      cta: 'Explore Ramp Travel',
    },
    {
      tone: 'friendly',
      headline: 'Better trips, better prices 🌎',
      body: "Did you know {company_name} could save on every business trip? Ramp Travel gives your team access to 300K+ hotels and all major airlines — with rates you won't find anywhere else.",
      cta: 'Check It Out',
    },
    {
      tone: 'urgent',
      headline: "You're leaving money on the table",
      body: '{company_name} spent {amount} on unmanaged travel last quarter. Every booking outside Ramp is a missed saving. Switch to Ramp Travel and start saving today.',
      cta: 'Start Saving Now',
    },
    {
      tone: 'data-driven',
      headline: '{amount} in potential travel savings',
      body: 'Based on {company_name}\'s travel patterns, we estimate {amount} in annual savings through negotiated rates, policy automation, and duplicate booking prevention.',
      cta: 'See Your Savings Report',
    },
  ],
  Cards: [
    {
      tone: 'professional',
      headline: 'Unlock premium rewards for {company_name}',
      body: 'With {amount} in monthly spend, your team qualifies for enhanced cashback, priority support, and custom spending controls that scale with your business.',
      cta: 'Upgrade Your Cards',
    },
    {
      tone: 'friendly',
      headline: 'Your spending power, supercharged ⚡',
      body: "Great news for {company_name} — you qualify for Ramp Premium! Get better rewards, higher limits, and dedicated support. It's an upgrade that pays for itself.",
      cta: 'Learn More',
    },
    {
      tone: 'urgent',
      headline: 'Stop leaving rewards on the table',
      body: 'At {amount}/month in card spend, {company_name} is missing out on thousands in annual cashback. Ramp Premium cards earn up to 2x more rewards on every transaction.',
      cta: 'Calculate My Savings',
    },
    {
      tone: 'data-driven',
      headline: 'Join 2,000+ companies earning more',
      body: 'Companies spending {amount}+/month earn an average of $48,000 more annually with Ramp Premium. See a personalized projection for {company_name}.',
      cta: 'Get My Projection',
    },
  ],
  'Bill Pay': [
    {
      tone: 'professional',
      headline: 'Automate your accounts payable',
      body: '{company_name} processed {amount} invoices manually last month. Ramp Bill Pay automates approvals, payments, and reconciliation — eliminating hours of manual work.',
      cta: 'See Bill Pay in Action',
    },
    {
      tone: 'friendly',
      headline: 'Bill pay, but make it easy ✨',
      body: "Tired of chasing invoices? Ramp Bill Pay handles the whole process — from intake to payment to reconciliation. Your AP team will thank you.",
      cta: 'Try It Free',
    },
    {
      tone: 'urgent',
      headline: 'Manual AP is costing you more than you think',
      body: 'Every manual invoice costs an average of $15 to process. At {amount} invoices/month, {company_name} could save over $18,000 annually with Ramp Bill Pay.',
      cta: 'Calculate Your Savings',
    },
    {
      tone: 'data-driven',
      headline: 'Process invoices 5x faster',
      body: 'Ramp Bill Pay users process invoices in under 2 minutes on average, compared to 10+ minutes manually. See how much time {company_name} could reclaim.',
      cta: 'See the Benchmark',
    },
  ],
  Procurement: [
    {
      tone: 'professional',
      headline: 'Introducing Ramp Procurement',
      body: 'Streamline every purchase from request to payment. New intake forms, automated approvals, vendor management, and purchase order tracking — all in one place.',
      cta: 'Get Early Access',
    },
    {
      tone: 'friendly',
      headline: 'Procurement just got a whole lot easier',
      body: 'No more spreadsheets, email chains, or lost approvals. Ramp Procurement brings your entire purchasing workflow into one simple, automated platform.',
      cta: 'Take a Tour',
    },
    {
      tone: 'urgent',
      headline: 'Stop chasing purchase approvals',
      body: "Your team shouldn't spend hours on procurement paperwork. Ramp Procurement automates the entire intake-to-pay workflow with customizable approval chains.",
      cta: 'Learn More',
    },
    {
      tone: 'data-driven',
      headline: 'Cut procurement cycle time by 70%',
      body: 'Enterprise teams using Ramp Procurement reduce average purchase cycle time from 14 days to 4 days. Full visibility from request to payment.',
      cta: 'See Case Studies',
    },
  ],
  Expenses: [
    {
      tone: 'professional',
      headline: 'Automate expense policy enforcement',
      body: 'Stop reviewing expenses manually. Ramp can enforce your policies in real-time — blocking out-of-policy spend before it happens and flagging anomalies automatically.',
      cta: 'Set Up Auto-Policies',
    },
    {
      tone: 'friendly',
      headline: 'Let the robots handle expense reviews 🤖',
      body: "Your finance team has better things to do than review every coffee receipt. Set up automated expense policies and let Ramp handle the rest.",
      cta: 'See How It Works',
    },
    {
      tone: 'urgent',
      headline: 'Your team spent {amount} hours on expense reviews last month',
      body: "That's time your finance team will never get back. Ramp's automated policy engine catches violations in real-time, before they become problems.",
      cta: 'Automate Now',
    },
    {
      tone: 'data-driven',
      headline: 'Reduce policy violations by 85%',
      body: 'Companies using Ramp\'s automated expense policies see an 85% reduction in violations and save an average of 15 hours/month in manual review time.',
      cta: 'View Benchmarks',
    },
  ],
  Accounting: [
    {
      tone: 'professional',
      headline: 'Auto-sync expenses to your accounting software',
      body: 'Stop manually exporting CSVs. Connect Ramp to {product} for real-time expense sync, automatic categorization, and one-click reconciliation.',
      cta: 'Connect Now',
    },
    {
      tone: 'friendly',
      headline: 'Your books, always up to date ✨',
      body: "Ramp now auto-syncs with {product}. No more end-of-month scrambles. Your expenses flow right into the right accounts, automatically.",
      cta: 'Try It Free',
    },
    {
      tone: 'urgent',
      headline: 'Manual CSV exports are slowing you down',
      body: '{company_name} exported expense data {amount} times last month. Ramp\'s direct integration with {product} eliminates manual exports entirely.',
      cta: 'Set Up Integration',
    },
    {
      tone: 'data-driven',
      headline: 'Close your books 3 days faster',
      body: 'Ramp users with connected accounting integrations close their books an average of 3 days faster. Real-time sync means no more reconciliation backlogs.',
      cta: 'See the Data',
    },
  ],
};

const toneColors = {
  professional: 'bg-blue-50 text-blue-700 border-blue-200',
  friendly: 'bg-green-50 text-green-700 border-green-200',
  urgent: 'bg-red-50 text-red-700 border-red-200',
  'data-driven': 'bg-purple-50 text-purple-700 border-purple-200',
};

function highlightTokens(text) {
  return text.replace(
    /\{(\w+)\}/g,
    '<span class="bg-amber-100 text-amber-800 px-1 rounded font-medium">{$1}</span>'
  );
}

export default function AIStudio() {
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedAudience, setSelectedAudience] = useState('');
  const [contextInput, setContextInput] = useState('');
  const [variants, setVariants] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [savedId, setSavedId] = useState(null);

  const handleGenerate = () => {
    if (!selectedProduct) return;
    setGenerating(true);
    setTimeout(() => {
      setVariants(generatedVariants[selectedProduct] || generatedVariants.Travel);
      setGenerating(false);
    }, 1200);
  };

  const handleCopy = (variant, idx) => {
    navigator.clipboard.writeText(`${variant.headline}\n\n${variant.body}\n\n${variant.cta}`);
    setCopiedId(idx);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSave = (idx) => {
    setSavedId(idx);
    setTimeout(() => setSavedId(null), 2000);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">AI Studio</h1>
        <p className="text-sm text-gray-500 mt-1">Generate context-aware recommendation copy</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Input Panel */}
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <h3 className="font-semibold text-gray-900">Context</h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Product</label>
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a product...</option>
                {products.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Target Audience</label>
              <select
                value={selectedAudience}
                onChange={(e) => setSelectedAudience(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select an audience...</option>
                {audiences.map((a) => (
                  <option key={a.id} value={a.id}>{a.name} ({a.estimatedReach.toLocaleString()})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Additional Context</label>
              <textarea
                value={contextInput}
                onChange={(e) => setContextInput(e.target.value)}
                placeholder="Paste user data, describe the scenario, or add product-specific context..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={!selectedProduct || generating}
              className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {generating ? (
                <>
                  <RefreshCw size={16} className="animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <Sparkles size={16} /> Generate Variants
                </>
              )}
            </button>
          </div>

          {/* Personalization Tokens */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">Personalization Tokens</h3>
            <div className="space-y-2">
              {[
                { token: '{company_name}', desc: 'User\'s company name' },
                { token: '{amount}', desc: 'Relevant dollar/number amount' },
                { token: '{product}', desc: 'Target product name' },
                { token: '{user_name}', desc: 'User\'s first name' },
              ].map(({ token, desc }) => (
                <div key={token} className="flex items-center justify-between">
                  <code className="text-xs bg-amber-50 text-amber-800 px-2 py-0.5 rounded">{token}</code>
                  <span className="text-xs text-gray-500">{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Output Panel */}
        <div className="col-span-2 space-y-4">
          {!variants && !generating && (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <Sparkles size={32} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 text-sm">Select a product and generate variants to see AI-powered copy suggestions.</p>
            </div>
          )}

          {generating && (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <RefreshCw size={32} className="mx-auto text-gray-400 mb-3 animate-spin" />
              <p className="text-gray-500 text-sm">Generating copy variants...</p>
            </div>
          )}

          {variants && !generating && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">{variants.length} Variants Generated</h3>
                <button
                  onClick={handleGenerate}
                  className="flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-gray-900"
                >
                  <RefreshCw size={12} /> Regenerate
                </button>
              </div>

              {variants.map((v, idx) => (
                <div key={idx} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${toneColors[v.tone]}`}>
                        {v.tone}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(v, idx)}
                        className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-50"
                      >
                        {copiedId === idx ? <Check size={12} className="text-green-600" /> : <Copy size={12} />}
                        {copiedId === idx ? 'Copied' : 'Copy'}
                      </button>
                      <button
                        onClick={() => handleSave(idx)}
                        className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-50"
                      >
                        {savedId === idx ? <Check size={12} className="text-green-600" /> : <Save size={12} />}
                        {savedId === idx ? 'Saved' : 'Save to Campaign'}
                      </button>
                    </div>
                  </div>
                  <div className="p-5 grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs text-gray-500 uppercase tracking-wide font-medium">Headline</label>
                        <p className="text-sm font-medium text-gray-900 mt-1" dangerouslySetInnerHTML={{ __html: highlightTokens(v.headline) }} />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 uppercase tracking-wide font-medium">Body</label>
                        <p className="text-sm text-gray-700 mt-1" dangerouslySetInnerHTML={{ __html: highlightTokens(v.body) }} />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 uppercase tracking-wide font-medium">CTA</label>
                        <p className="text-sm font-medium text-blue-600 mt-1">{v.cta}</p>
                      </div>
                    </div>
                    {/* Preview Card */}
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                      <p className="text-[10px] uppercase text-gray-400 tracking-wider mb-3">Preview</p>
                      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-6 h-6 bg-green-100 rounded flex items-center justify-center">
                            <span className="text-green-700 text-[10px] font-bold">R</span>
                          </div>
                          <span className="text-[10px] font-medium text-gray-400 uppercase">Recommended for you</span>
                        </div>
                        <h4 className="text-sm font-semibold text-gray-900">{v.headline.replace(/\{(\w+)\}/g, '...')}</h4>
                        <p className="text-xs text-gray-600 mt-1 line-clamp-2">{v.body.replace(/\{(\w+)\}/g, '...')}</p>
                        <button className="mt-3 text-xs font-medium text-white bg-gray-900 px-3 py-1.5 rounded-md">
                          {v.cta}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
