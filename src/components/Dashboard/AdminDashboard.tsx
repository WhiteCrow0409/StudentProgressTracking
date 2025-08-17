import React, { useState } from 'react'
import { CreatePoll } from '../Admin/CreatePoll'
import { ManageLadders } from '../Admin/ManageLadders'
import { PollsList } from '../Student/PollsList'
import { Vote, Trophy, BarChart3 } from 'lucide-react'

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'polls' | 'create' | 'ladders'>('create')

  const tabs = [
    { id: 'create' as const, label: 'Create Poll', icon: Vote },
    { id: 'polls' as const, label: 'View Polls', icon: BarChart3 },
    { id: 'ladders' as const, label: 'Manage Ladders', icon: Trophy },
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
        {activeTab === 'create' && <CreatePoll />}
        {activeTab === 'polls' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">All Polls</h2>
              <p className="text-gray-600">View and manage all created polls with detailed responses</p>
            </div>
            <PollsList />
          </div>
        )}
        {activeTab === 'ladders' && <ManageLadders />}
      </div>
    </div>
  )
}