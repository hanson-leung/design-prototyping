import React, { createContext, useContext, useState, useCallback } from 'react';
import { MOCK_CAMPAIGNS } from '../data/mockData';

const CampaignContext = createContext(null);

export function CampaignProvider({ children }) {
  const [campaigns, setCampaigns] = useState(MOCK_CAMPAIGNS);

  const addCampaign = useCallback((campaign) => {
    const newCampaign = {
      ...campaign,
      id: `camp-${Date.now()}`,
      status: 'draft',
      workflowStage: 0,
      createdAt: new Date().toISOString().split('T')[0],
      comments: [],
      metrics: null,
    };
    setCampaigns((prev) => [newCampaign, ...prev]);
    return newCampaign;
  }, []);

  const forkCampaign = useCallback((parentId, overrides = {}) => {
    let testGroup;
    setCampaigns((prev) => {
      const parent = prev.find((c) => c.id === parentId);
      if (!parent) return prev;

      // Determine test group
      testGroup = parent.testGroup || `test-${Date.now()}`;
      const existingVariants = prev.filter((c) => c.testGroup === testGroup);
      const variantLetter = String.fromCharCode(66 + existingVariants.length); // B, C, D...

      const forked = {
        ...parent,
        ...overrides,
        id: `camp-${Date.now()}`,
        name: overrides.name || `${parent.name} — Test ${variantLetter}`,
        testGroup,
        testVariant: variantLetter,
        parentCampaignId: parentId,
        status: 'draft',
        workflowStage: 0,
        createdAt: new Date().toISOString().split('T')[0],
        comments: [],
        metrics: null,
      };

      // Also tag the parent with the test group if not already
      return prev.map((c) =>
        c.id === parentId ? { ...c, testGroup, testVariant: c.testVariant || 'A' } : c
      ).concat(forked);
    });

    return testGroup;
  }, []);

  const updateCampaign = useCallback((id, updates) => {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  }, []);

  const addComment = useCallback((id, comment) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              comments: [
                ...c.comments,
                { ...comment, timestamp: new Date().toISOString().split('T')[0] },
              ],
            }
          : c
      )
    );
  }, []);

  const advanceStage = useCallback((id) => {
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const nextStage = Math.min(c.workflowStage + 1, 4);
        const statusMap = {
          0: 'draft',
          1: 'in-review',
          2: 'assets-needed',
          3: 'approved',
          4: 'live',
        };
        return {
          ...c,
          workflowStage: nextStage,
          status: statusMap[nextStage],
        };
      })
    );
  }, []);

  return (
    <CampaignContext.Provider
      value={{ campaigns, addCampaign, forkCampaign, updateCampaign, addComment, advanceStage }}
    >
      {children}
    </CampaignContext.Provider>
  );
}

export function useCampaigns() {
  const ctx = useContext(CampaignContext);
  if (!ctx) throw new Error('useCampaigns must be used within CampaignProvider');
  return ctx;
}
