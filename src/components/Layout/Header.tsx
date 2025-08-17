import React from 'react'
import { useAuth } from '../../hooks/useAuth'
import { LogOut, Shield, Users, BarChart3 } from 'lucide-react'

export function Header() {
  const { profile, signOut } = useAuth()

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                 Polling and Rankings
              </h1>
              <p className="text-sm text-gray-500">
                {profile?.role === 'admin' ? 'Admin Dashboard' : 'Student Portal'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              {profile?.role === 'admin' ? (
                <Shield className="w-5 h-5 text-purple-600" />
              ) : (
                <Users className="w-5 h-5 text-blue-600" />
              )}
              <span className="text-sm font-medium text-gray-700">
                {profile?.name}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                profile?.role === 'admin' 
                  ? 'bg-purple-100 text-purple-800' 
                  : 'bg-blue-100 text-blue-800'
              }`}>
                {profile?.role}
              </span>
            </div>

            <button
              onClick={signOut}
              className="inline-flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}