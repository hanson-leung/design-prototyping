import React, { useState } from 'react';
import { Plus, Trash2, Users, Save, ChevronDown } from 'lucide-react';
import { audiences, availableCriteria, operators } from '../../data/mockAudiences';
import { campaigns } from '../../data/mockCampaigns';

export default function AudienceBuilder() {
  const [selectedAudience, setSelectedAudience] = useState(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const [builderRules, setBuilderRules] = useState([
    { field: '', operator: 'is', value: '', group: 'AND' },
  ]);
  const [segmentName, setSegmentName] = useState('');
  const [saved, setSaved] = useState(false);

  const allFields = availableCriteria.flatMap((c) => c.fields);

  const addRule = () => {
    setBuilderRules([...builderRules, { field: '', operator: 'is', value: '', group: 'AND' }]);
  };

  const removeRule = (idx) => {
    if (builderRules.length > 1) {
      setBuilderRules(builderRules.filter((_, i) => i !== idx));
    }
  };

  const updateRule = (idx, key, value) => {
    const updated = [...builderRules];
    updated[idx] = { ...updated[idx], [key]: value };
    setBuilderRules(updated);
  };

  const filledRules = builderRules.filter((r) => r.field && r.value);
  const estimatedReach = filledRules.length > 0
    ? Math.max(500, Math.round(25000 / Math.pow(1.8, filledRules.length)))
    : 0;

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audiences</h1>
          <p className="text-sm text-gray-500 mt-1">Manage user segments and targeting criteria</p>
        </div>
        <button
          onClick={() => { setShowBuilder(true); setSelectedAudience(null); }}
          className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
        >
          <Plus size={16} /> New Segment
        </button>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Segment List */}
        <div className="space-y-3">
          {audiences.map((a) => {
            const linkedCampaigns = campaigns.filter((c) => a.campaigns.includes(c.id));
            return (
              <button
                key={a.id}
                onClick={() => { setSelectedAudience(a); setShowBuilder(false); }}
                className={`w-full text-left bg-white rounded-xl border p-4 transition-colors ${
                  selectedAudience?.id === a.id
                    ? 'border-gray-900 ring-1 ring-gray-900'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-sm font-medium text-gray-900">{a.name}</h3>
                  <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                    {a.type}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-2">{a.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Users size={12} />
                    {a.estimatedReach.toLocaleString()} users
                  </div>
                  <span className="text-xs text-gray-400">
                    {linkedCampaigns.length} campaign{linkedCampaigns.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Detail / Builder */}
        <div className="col-span-2">
          {selectedAudience && !showBuilder && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-gray-900">{selectedAudience.name}</h2>
                    <p className="text-xs text-gray-500 mt-0.5">{selectedAudience.description}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users size={16} className="text-gray-400" />
                    <span className="font-bold text-gray-900">{selectedAudience.estimatedReach.toLocaleString()}</span>
                    <span className="text-gray-500">est. reach</span>
                  </div>
                </div>
              </div>
              <div className="p-5 space-y-5">
                {/* Rules */}
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-3">Targeting Rules</h3>
                  <div className="space-y-2">
                    {selectedAudience.rules.map((r, i) => (
                      <div key={i} className="flex items-center gap-2">
                        {i > 0 && (
                          <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded w-10 text-center">
                            {r.group}
                          </span>
                        )}
                        {i === 0 && <span className="w-10" />}
                        <div className="flex-1 bg-gray-50 rounded-lg px-3 py-2 flex items-center gap-2 text-sm">
                          <span className="font-medium text-gray-700">{r.field}</span>
                          <span className="text-gray-400">{r.operator}</span>
                          <span className="font-medium text-gray-900">{r.value}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Linked Campaigns */}
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-3">Linked Campaigns</h3>
                  <div className="space-y-2">
                    {campaigns
                      .filter((c) => selectedAudience.campaigns.includes(c.id))
                      .map((c) => (
                        <div key={c.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                          <span className="text-sm text-gray-700">{c.name}</span>
                          <span className="text-xs text-gray-500">{c.status}</span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Meta */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-gray-500">Created by</p>
                    <p className="text-gray-900">{selectedAudience.createdBy}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Last updated</p>
                    <p className="text-gray-900">{selectedAudience.lastUpdated}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showBuilder && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Build New Segment</h2>
                <p className="text-xs text-gray-500 mt-0.5">Define targeting rules to create a user segment</p>
              </div>
              <div className="p-5 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Segment Name</label>
                  <input
                    type="text"
                    value={segmentName}
                    onChange={(e) => setSegmentName(e.target.value)}
                    placeholder="e.g., High-Growth Startups"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Rule Builder */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Rules</label>
                  <div className="space-y-2">
                    {builderRules.map((rule, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        {idx > 0 && (
                          <select
                            value={rule.group}
                            onChange={(e) => updateRule(idx, 'group', e.target.value)}
                            className="w-16 px-2 py-2 border border-gray-200 rounded-lg text-xs font-medium text-blue-600 bg-blue-50 focus:outline-none"
                          >
                            <option value="AND">AND</option>
                            <option value="OR">OR</option>
                          </select>
                        )}
                        {idx === 0 && <span className="w-16" />}
                        <select
                          value={rule.field}
                          onChange={(e) => updateRule(idx, 'field', e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select field...</option>
                          {availableCriteria.map((cat) => (
                            <optgroup key={cat.category} label={cat.category}>
                              {cat.fields.map((f) => (
                                <option key={f} value={f}>{f.replace(/_/g, ' ')}</option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                        <select
                          value={rule.operator}
                          onChange={(e) => updateRule(idx, 'operator', e.target.value)}
                          className="w-36 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {operators.map((op) => (
                            <option key={op} value={op}>{op}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={rule.value}
                          onChange={(e) => updateRule(idx, 'value', e.target.value)}
                          placeholder="Value..."
                          className="w-40 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          onClick={() => removeRule(idx)}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={addRule}
                    className="mt-3 flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    <Plus size={14} /> Add Rule
                  </button>
                </div>

                {/* Estimated Reach */}
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Estimated Reach</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {filledRules.length === 0
                          ? 'Add rules to see reach estimate'
                          : `Based on ${filledRules.length} rule${filledRules.length !== 1 ? 's' : ''}`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        {estimatedReach > 0 ? estimatedReach.toLocaleString() : '—'}
                      </p>
                      {estimatedReach > 0 && <p className="text-xs text-gray-500">users</p>}
                    </div>
                  </div>
                  {estimatedReach > 0 && (
                    <div className="mt-3">
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div
                          className="bg-blue-600 h-1.5 rounded-full transition-all"
                          style={{ width: `${Math.min(100, (estimatedReach / 25000) * 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                        <span>0</span>
                        <span>25,000</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Save */}
                <div className="flex justify-end">
                  <button
                    onClick={handleSave}
                    disabled={!segmentName || filledRules.length === 0}
                    className="flex items-center gap-2 bg-gray-900 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    {saved ? <><Save size={16} /> Saved!</> : <><Save size={16} /> Save Segment</>}
                  </button>
                </div>
              </div>
            </div>
          )}

          {!selectedAudience && !showBuilder && (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <Users size={32} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 text-sm">Select a segment to view details, or create a new one.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
