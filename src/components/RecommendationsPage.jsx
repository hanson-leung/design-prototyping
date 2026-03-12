import React, { useState, useEffect } from 'react'
import { User, Sparkles, Megaphone } from 'lucide-react'
import * as LucideIcons from 'lucide-react'
import RecommendationCard from './RecommendationCard'
import SetupWizard from './SetupWizard'
import { recommendations } from '../data/recommendations'

const RecommendationsPage = () => {
  const [selectedRecommendation, setSelectedRecommendation] = useState(null)
  const [completedRecommendations, setCompletedRecommendations] = useState(new Map())
  const [snoozedRecommendations, setSnoozedRecommendations] = useState(new Map())
  const [dismissedRecommendations, setDismissedRecommendations] = useState(new Set())
  const [activeTab, setActiveTab] = useState('for-you')
  const [visibleRecommendations, setVisibleRecommendations] = useState([])
  const [lastUpdated, setLastUpdated] = useState(new Date())

  // Rotate recommendations every 15 seconds
  useEffect(() => {
    const shuffled = [...recommendations].sort(() => Math.random() - 0.5)
    setVisibleRecommendations(shuffled)

    const rotateInterval = setInterval(() => {
      setVisibleRecommendations(prev => {
        const shuffled = [...prev].sort(() => Math.random() - 0.5)
        const removed = shuffled.pop()
        const newOrder = [removed, ...shuffled]
        return newOrder
      })
      setLastUpdated(new Date())
    }, 15000)

    return () => clearInterval(rotateInterval)
  }, [])

  const handleStartSetup = (recommendation) => {
    setSelectedRecommendation(recommendation)
  }

  const handleCompleteSetup = (recommendationId, data) => {
    setCompletedRecommendations(prev => {
      const newMap = new Map(prev)
      newMap.set(recommendationId, {
        completedAt: new Date(),
        data: data
      })
      return newMap
    })
    setSelectedRecommendation(null)
  }

  const handleCancelSetup = () => {
    setSelectedRecommendation(null)
  }

  const handleSnooze = (recommendationId, duration) => {
    const snoozeUntil = new Date()
    switch (duration) {
      case '1-day':
        snoozeUntil.setDate(snoozeUntil.getDate() + 1)
        break
      case '1-week':
        snoozeUntil.setDate(snoozeUntil.getDate() + 7)
        break
      case '1-month':
        snoozeUntil.setMonth(snoozeUntil.getMonth() + 1)
        break
      default:
        return
    }

    setSnoozedRecommendations(prev => {
      const newMap = new Map(prev)
      newMap.set(recommendationId, {
        snoozedAt: new Date(),
        snoozeUntil: snoozeUntil,
        duration: duration
      })
      return newMap
    })
  }

  const handleDismiss = (recommendationId) => {
    setDismissedRecommendations(prev => new Set([...prev, recommendationId]))
  }

  const handleUnsnooze = (recommendationId) => {
    setSnoozedRecommendations(prev => {
      const newMap = new Map(prev)
      newMap.delete(recommendationId)
      return newMap
    })
  }

  const isRecommendationVisible = (rec) => {
    if (dismissedRecommendations.has(rec.id)) return false
    if (completedRecommendations.has(rec.id)) return false

    const snoozeData = snoozedRecommendations.get(rec.id)
    if (snoozeData) {
      const now = new Date()
      if (now < snoozeData.snoozeUntil) return false
    }

    return true
  }

  const completedCount = completedRecommendations.size

  const groupedRecommendations = {
    'am-selected': visibleRecommendations.filter(r => r.type === 'am-selected' && isRecommendationVisible(r)),
    'auto-generated': visibleRecommendations.filter(r => r.type === 'auto-generated' && isRecommendationVisible(r)),
    'whats-new': visibleRecommendations
      .filter(r => r.type === 'whats-new' && isRecommendationVisible(r))
      .sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate)), // Sort by date, newest first
  }

  const snoozedList = visibleRecommendations.filter(r => {
    const snoozeData = snoozedRecommendations.get(r.id)
    if (!snoozeData) return false
    const now = new Date()
    return now < snoozeData.snoozeUntil
  })

  const historyRecommendations = visibleRecommendations
    .filter(r => completedRecommendations.has(r.id))
    .sort((a, b) => {
      const dateA = completedRecommendations.get(a.id)?.completedAt || new Date()
      const dateB = completedRecommendations.get(b.id)?.completedAt || new Date()
      return dateB - dateA
    })

  const sectionHeaders = {
    'am-selected': {
      title: 'Selected by Your Account Manager',
      description: 'Personalized recommendations based on your business goals',
      icon: User
    },
    'auto-generated': {
      title: 'Smart Recommendations',
      description: 'AI-powered suggestions based on your activity and data',
      icon: Sparkles
    },
    'whats-new': {
      title: "What's New",
      description: 'Latest features and product updates',
      icon: Megaphone
    }
  }

  const formatTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000)
    if (seconds < 60) return 'just now'
    if (seconds < 120) return '1 min ago'
    if (seconds < 3600) return `${Math.floor(seconds / 60)} mins ago`
    return 'recently'
  }

  const formatCompletedDate = (date) => {
    const now = new Date()
    const diff = now - date
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days} days ago`
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const formatSnoozeUntil = (date) => {
    const now = new Date()
    const diff = date - now
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (hours < 24) return `${hours} hours`
    if (days === 1) return 'Tomorrow'
    if (days < 7) return `${days} days`
    if (days < 30) return `${Math.floor(days / 7)} weeks`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-semibold text-slate-900">Optimize Your Business</h1>
          <p className="mt-1 text-sm text-slate-600">Personalized recommendations to help you grow</p>
          {completedCount > 0 && (
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {completedCount} recommendation{completedCount !== 1 ? 's' : ''} completed
            </div>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Tabs */}
        <div className="flex gap-1 border-b border-slate-200 mb-8">
          <button
            onClick={() => setActiveTab('for-you')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'for-you'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            For You
            {Object.values(groupedRecommendations).flat().length > 0 && (
              <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${
                activeTab === 'for-you' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {Object.values(groupedRecommendations).flat().length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('snoozed')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'snoozed'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Snoozed
            {snoozedList.length > 0 && (
              <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${
                activeTab === 'snoozed' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {snoozedList.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'history'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            History
            {completedCount > 0 && (
              <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${
                activeTab === 'history' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {completedCount}
              </span>
            )}
          </button>
        </div>

        {/* For You Tab */}
        {activeTab === 'for-you' && (
          <>
            {/* Waitlist Hero */}
            <div className="mb-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-8 md:p-12 text-white relative overflow-hidden">
              <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:20px_20px]"></div>
              <div className="relative z-10 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium mb-4">
                  <Sparkles className="w-4 h-4" />
                  Coming Soon
                </div>
                <h2 className="text-3xl md:text-4xl font-bold mb-3">Advanced Analytics Suite</h2>
                <p className="text-lg text-slate-300 mb-6">
                  Get predictive insights, custom dashboards, and automated reports. Be the first to know when we launch.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="flex-1 px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white placeholder:text-slate-400 focus:outline-none focus:border-white/40 transition-colors"
                  />
                  <button className="px-6 py-3 bg-white text-slate-900 rounded-lg font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap">
                    Join Waitlist
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-3">Join 2,847 businesses already on the waitlist</p>
              </div>
            </div>

            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-slate-900">Recommendations for you</h2>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                Updated {formatTimeAgo(lastUpdated)}
              </div>
            </div>

            <div className="space-y-3">
              {Object.values(groupedRecommendations).flat().map(recommendation => (
                <RecommendationCard
                  key={recommendation.id}
                  recommendation={recommendation}
                  isCompleted={false}
                  onStartSetup={handleStartSetup}
                  onSnooze={handleSnooze}
                  onDismiss={handleDismiss}
                />
              ))}
            </div>
          </>
        )}

        {/* Snoozed Tab */}
        {activeTab === 'snoozed' && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900">Snoozed Recommendations</h2>
              <p className="text-sm text-slate-600 mt-1">These recommendations are temporarily hidden and will return after the snooze period</p>
            </div>
            {snoozedList.length === 0 ? (
              <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-1">No snoozed recommendations</h3>
                <p className="text-sm text-slate-600">Snooze recommendations to see them later</p>
              </div>
            ) : (
              <div className="space-y-3">
                {snoozedList.map(recommendation => {
                  const snoozeData = snoozedRecommendations.get(recommendation.id)
                  return (
                    <div key={recommendation.id} className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between hover:border-slate-300 transition-colors">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <svg className="w-6 h-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-slate-900">{recommendation.title}</h3>
                          <p className="text-sm text-slate-600 mt-0.5 line-clamp-1">{recommendation.description}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-xs text-slate-500">Returns in {formatSnoozeUntil(snoozeData?.snoozeUntil)}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleUnsnooze(recommendation.id)}
                        className="ml-4 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        Unsnooze
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900">Completed Recommendations</h2>
              <p className="text-sm text-slate-600 mt-1">View your optimization history and setup details</p>
            </div>
            {historyRecommendations.length === 0 ? (
              <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-1">No completed recommendations yet</h3>
                <p className="text-sm text-slate-600">Complete your first recommendation to see it here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {historyRecommendations.map(recommendation => {
                  const completionData = completedRecommendations.get(recommendation.id)
                  return (
                    <div key={recommendation.id} className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between hover:border-slate-300 transition-colors">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-slate-900">{recommendation.title}</h3>
                          <p className="text-sm text-slate-600 mt-0.5 line-clamp-1">{recommendation.description}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-xs text-emerald-600 font-medium">Completed {formatCompletedDate(completionData?.completedAt)}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleStartSetup(recommendation)}
                        className="ml-4 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        Reconfigure
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {selectedRecommendation && (
        <SetupWizard
          recommendation={selectedRecommendation}
          onComplete={handleCompleteSetup}
          onCancel={handleCancelSetup}
        />
      )}
    </div>
  )
}

export default RecommendationsPage
