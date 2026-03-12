import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import CampaignsList from './components/campaigns/CampaignsList';
import CampaignCreate from './components/campaigns/CampaignCreate';
import CampaignDetail from './components/campaigns/CampaignDetail';
import AutoCampaign from './components/campaigns/AutoCampaign';
import ForkCampaign from './components/campaigns/ForkCampaign';
import Calendar from './components/calendar/Calendar';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/campaigns" replace />} />
        <Route path="/campaigns" element={<CampaignsList />} />
        <Route path="/campaigns/new" element={<AutoCampaign />} />
        <Route path="/campaigns/new/manual" element={<CampaignCreate />} />
        <Route path="/campaigns/:id" element={<CampaignDetail />} />
        <Route path="/campaigns/:id/fork" element={<ForkCampaign />} />
        <Route path="/calendar" element={<Calendar />} />
      </Routes>
    </Layout>
  );
}
