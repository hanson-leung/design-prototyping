import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval,
  format, isSameMonth, isSameDay, addMonths, subMonths, parseISO, isWithinInterval,
} from 'date-fns';
import { campaigns, statusColors } from '../../data/mockCampaigns';

const eventTypes = [
  { label: 'Campaign Launch', color: 'bg-green-500' },
  { label: 'Campaign End', color: 'bg-red-400' },
  { label: 'A/B Test Window', color: 'bg-blue-400' },
  { label: 'In Review', color: 'bg-yellow-400' },
];

function getEventsForDate(date) {
  const events = [];
  campaigns.forEach((c) => {
    if (c.startDate && isSameDay(parseISO(c.startDate), date)) {
      events.push({ type: 'launch', label: `Launch: ${c.name}`, campaign: c, color: 'bg-green-500' });
    }
    if (c.endDate && isSameDay(parseISO(c.endDate), date)) {
      events.push({ type: 'end', label: `End: ${c.name}`, campaign: c, color: 'bg-red-400' });
    }
    if (
      c.abTest &&
      c.startDate &&
      c.endDate &&
      isWithinInterval(date, { start: parseISO(c.startDate), end: parseISO(c.endDate) }) &&
      !isSameDay(parseISO(c.startDate), date) &&
      !isSameDay(parseISO(c.endDate), date)
    ) {
      events.push({ type: 'abtest', label: `A/B: ${c.name}`, campaign: c, color: 'bg-blue-400' });
    }
  });
  return events;
}

function hasEvents(date) {
  return campaigns.some((c) => {
    if (c.startDate && isSameDay(parseISO(c.startDate), date)) return true;
    if (c.endDate && isSameDay(parseISO(c.endDate), date)) return true;
    return false;
  });
}

function getDotsForDate(date) {
  const dots = [];
  campaigns.forEach((c) => {
    if (c.startDate && isSameDay(parseISO(c.startDate), date)) dots.push('bg-green-500');
    if (c.endDate && isSameDay(parseISO(c.endDate), date)) dots.push('bg-red-400');
    if (c.status === 'In Review' && c.startDate && isSameDay(parseISO(c.startDate), date)) dots.push('bg-yellow-400');
  });
  // Show A/B test as a subtle bar for active dates
  campaigns.forEach((c) => {
    if (c.abTest && c.startDate && c.endDate) {
      try {
        if (isWithinInterval(date, { start: parseISO(c.startDate), end: parseISO(c.endDate) })) {
          if (!dots.includes('bg-blue-400')) dots.push('bg-blue-400');
        }
      } catch {}
    }
  });
  return dots.slice(0, 3);
}

export default function ReleaseCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 1, 1)); // Feb 2026
  const [selectedDate, setSelectedDate] = useState(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const selectedEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Release Calendar</h1>
        <p className="text-sm text-gray-500 mt-1">Campaign launches and release schedule</p>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {/* Calendar */}
        <div className="col-span-3 bg-white rounded-xl border border-gray-200 p-5">
          {/* Month Nav */}
          <div className="flex items-center justify-between mb-5">
            <button
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <h2 className="text-lg font-semibold text-gray-900">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <button
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 mb-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="text-center text-xs font-medium text-gray-500 py-2">
                {d}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-px bg-gray-100 rounded-lg overflow-hidden">
            {days.map((day) => {
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const dots = getDotsForDate(day);
              const isToday = isSameDay(day, new Date(2026, 1, 13));

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  className={`bg-white p-2 min-h-[80px] text-left transition-colors ${
                    isCurrentMonth ? '' : 'opacity-40'
                  } ${isSelected ? 'ring-2 ring-inset ring-blue-500' : 'hover:bg-gray-50'}`}
                >
                  <span
                    className={`text-sm ${
                      isToday
                        ? 'bg-gray-900 text-white w-6 h-6 rounded-full flex items-center justify-center'
                        : isCurrentMonth
                        ? 'text-gray-900'
                        : 'text-gray-400'
                    }`}
                  >
                    {format(day, 'd')}
                  </span>
                  {dots.length > 0 && (
                    <div className="flex gap-1 mt-1.5">
                      {dots.map((color, i) => (
                        <div key={i} className={`w-1.5 h-1.5 rounded-full ${color}`} />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Legend */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">Legend</h3>
            <div className="space-y-2">
              {eventTypes.map(({ label, color }) => (
                <div key={label} className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
                  <span className="text-xs text-gray-600">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Date Events */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">
              {selectedDate ? format(selectedDate, 'MMMM d, yyyy') : 'Select a date'}
            </h3>
            {selectedDate ? (
              selectedEvents.length > 0 ? (
                <div className="space-y-2">
                  {selectedEvents.map((e, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <div className={`w-2 h-2 rounded-full mt-1.5 ${e.color}`} />
                      <div>
                        <p className="text-xs font-medium text-gray-900">{e.label}</p>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${statusColors[e.campaign.status]}`}>
                          {e.campaign.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400">No events on this date.</p>
              )
            ) : (
              <p className="text-xs text-gray-400">Click a date to see events.</p>
            )}
          </div>

          {/* Upcoming */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">Upcoming Launches</h3>
            <div className="space-y-2">
              {campaigns
                .filter((c) => c.startDate && parseISO(c.startDate) >= new Date(2026, 1, 13))
                .sort((a, b) => parseISO(a.startDate) - parseISO(b.startDate))
                .slice(0, 5)
                .map((c) => (
                  <div key={c.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-900 truncate max-w-[140px]">{c.name}</p>
                      <p className="text-[10px] text-gray-400">{format(parseISO(c.startDate), 'MMM d')}</p>
                    </div>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${statusColors[c.status]}`}>
                      {c.status}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
