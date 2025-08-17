import React, { useState } from 'react'
import { PollsList } from '../Student/PollsList'
import { Leaderboard } from '../Student/Leaderboard'
import { Vote, Trophy } from 'lucide-react'

export function StudentDashboard() {
  const [activeTab, setActiveTab] = useState<'polls' | 'leaderboard'>('polls')

  const tabs = [
    { id: 'polls' as const, label: 'Polls', icon: Vote },
    { id: 'leaderboard' as const, label: 'Leaderboard', icon: Trophy },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Tab Navigation */}
      <div className="mb-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'polls' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Active Polls</h2>
              <p className="text-gray-600">Participate in polls and view real-time results</p>
            </div>
            <PollsList />
          </div>
        )}
        {activeTab === 'leaderboard' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Progress & Rankings</h2>
              <p className="text-gray-600">Track your ladder progress and compare with other students</p>
            </div>
            <Leaderboard />
          </div>
        )}
      </div>
    </div>
  )
}