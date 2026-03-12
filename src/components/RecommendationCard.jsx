import React, { useState, useRef, useEffect } from 'react'
import * as LucideIcons from 'lucide-react'
import { Clock, MoreVertical, Moon, Calendar, CalendarDays, X } from 'lucide-react'

const RecommendationCard = ({ recommendation, isCompleted, onStartSetup, onSnooze, onDismiss }) => {
  const [showMenu, setShowMenu] = useState(false)
  const menuRef = useRef(null)

  const Icon = LucideIcons[recommendation.icon] || LucideIcons.Star

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false)
      }
    }

    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showMenu])

  const handleSnoozeClick = (duration) => {
    onSnooze(recommendation.id, duration)
    setShowMenu(false)
  }

  const handleDismissClick = () => {
    onDismiss(recommendation.id)
    setShowMenu(false)
  }

  const getTypeLabel = (type) => {
    switch (type) {
      case 'am-selected':
        return { label: 'AM Selected', color: 'bg-blue-100 text-blue-700' }
      case 'auto-generated':
        return { label: 'Smart', color: 'bg-purple-100 text-purple-700' }
      case 'whats-new':
        return { label: 'New', color: 'bg-pink-100 text-pink-700' }
      default:
        return { label: type, color: 'bg-slate-100 text-slate-700' }
    }
  }

  const getImpactColor = (impact) => {
    switch (impact?.toLowerCase()) {
      case 'high':
        return 'text-emerald-600'
      case 'medium':
        return 'text-amber-600'
      case 'low':
        return 'text-slate-600'
      default:
        return 'text-slate-600'
    }
  }

  const typeInfo = getTypeLabel(recommendation.type)

  return (
    <div className={`bg-white border border-slate-200 rounded-xl p-6 hover:border-slate-300 hover:shadow-sm transition-all ${
      isCompleted ? 'opacity-60' : ''
    }`}>
      {isCompleted && (
        <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Completed
        </div>
      )}

      {!isCompleted && onSnooze && onDismiss && (
        <div className="absolute top-4 right-4" ref={menuRef}>
          <button
            onClick={(e) => {
              e.stopPropagation()
              setShowMenu(!showMenu)
            }}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
          {showMenu && (
            <div className="absolute top-full right-0 mt-1 w-48 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden z-10">
              <button
                onClick={() => handleSnoozeClick('1-day')}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Moon className="w-4 h-4 text-slate-400" />
                Snooze 1 day
              </button>
              <button
                onClick={() => handleSnoozeClick('1-week')}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Calendar className="w-4 h-4 text-slate-400" />
                Snooze 1 week
              </button>
              <button
                onClick={() => handleSnoozeClick('1-month')}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <CalendarDays className="w-4 h-4 text-slate-400" />
                Snooze 1 month
              </button>
              <div className="border-t border-slate-200"></div>
              <button
                onClick={handleDismissClick}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <X className="w-4 h-4" />
                Dismiss
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex items-start gap-6">
        <div className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: recommendation.iconColor + '15' }}>
          <Icon className="w-7 h-7" style={{ color: recommendation.iconColor }} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex-1">
              <span className={`inline-block px-2 py-0.5 ${typeInfo.color} rounded text-xs font-semibold uppercase tracking-wide mb-2`}>
                {typeInfo.label}
              </span>
              {recommendation.context && (
                <p className="text-sm text-slate-600 leading-relaxed mb-3">
                  {recommendation.context}
                </p>
              )}
              <h3 className="text-lg font-semibold text-slate-900 mb-2">{recommendation.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{recommendation.description}</p>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-4 text-xs">
              {recommendation.impact && (
                <span className={`flex items-center gap-1.5 font-medium ${getImpactColor(recommendation.impact)}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    recommendation.impact.toLowerCase() === 'high' ? 'bg-emerald-600' :
                    recommendation.impact.toLowerCase() === 'medium' ? 'bg-amber-600' : 'bg-slate-600'
                  }`}></span>
                  {recommendation.impact} Impact
                </span>
              )}
              {recommendation.estimatedTime && (
                <span className="flex items-center gap-1.5 text-slate-500">
                  <Clock className="w-3.5 h-3.5" />
                  {recommendation.estimatedTime}
                </span>
              )}
              {recommendation.releaseDate && (
                <span className="text-slate-500">
                  Released {new Date(recommendation.releaseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              )}
            </div>
            <button
              onClick={() => onStartSetup(recommendation)}
              disabled={isCompleted}
              className={`px-5 py-2 rounded-lg font-medium text-sm transition-colors ${
                isCompleted
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {isCompleted ? 'Set Up Again' : 'Get Started'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RecommendationCard
