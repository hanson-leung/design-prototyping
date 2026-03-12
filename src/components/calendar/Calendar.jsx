import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCampaigns } from '../../context/CampaignContext';
import { STATUSES } from '../../data/mockData';

export default function Calendar() {
  const { campaigns } = useCampaigns();
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  // Map campaigns to dates
  const campaignsByDate = {};
  campaigns.forEach((c) => {
    const d = new Date(c.launchDate);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const key = d.getDate();
      if (!campaignsByDate[key]) campaignsByDate[key] = [];
      campaignsByDate[key].push(c);
    }
  });

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Calendar</h1>
          <p className="mt-1 text-sm text-muted-foreground">Campaign launch dates</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={prevMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card hover:bg-accent transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold min-w-[160px] text-center">{monthName}</span>
          <button
            onClick={nextMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card hover:bg-accent transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-border">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground text-center">
              {day}
            </div>
          ))}
        </div>

        {/* Date grid */}
        <div className="grid grid-cols-7">
          {days.map((day, i) => {
            const isToday = day && today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
            const dayCampaigns = day ? campaignsByDate[day] || [] : [];
            return (
              <div
                key={i}
                className={`min-h-[100px] border-b border-r border-border p-2 ${
                  !day ? 'bg-muted/30' : 'hover:bg-accent/30'
                } ${i % 7 === 6 ? 'border-r-0' : ''}`}
              >
                {day && (
                  <>
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-medium ${
                        isToday
                          ? 'bg-foreground text-background font-bold'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {day}
                    </span>
                    <div className="mt-1 space-y-1">
                      {dayCampaigns.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => navigate(`/campaigns/${c.id}`)}
                          className={`w-full rounded px-1.5 py-0.5 text-left text-[10px] font-semibold truncate transition-opacity hover:opacity-80 ${STATUSES[c.status]?.color}`}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
