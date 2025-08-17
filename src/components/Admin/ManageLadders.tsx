import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Trophy, Users, TrendingUp, Save } from 'lucide-react'

interface User {
  id: string
  name: string
  email: string
  role: string
}

interface LadderProgress {
  id: string
  user_id: string
  ladder_name: 'A' | 'B' | 'C' | 'D'
  solved_count: number
  users: {
    name: string
  }
}

export function ManageLadders() {
  const [users, setUsers] = useState<User[]>([])
  const [ladderProgress, setLadderProgress] = useState<LadderProgress[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Fetch all students
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'student')

      if (usersError) throw usersError

      // Fetch ladder progress
      const { data: progressData, error: progressError } = await supabase
        .from('ladder_progress')
        .select(`
          *,
          users (
            name
          )
        `)

      if (progressError) throw progressError

      setUsers(usersData || [])
      setLadderProgress(progressData || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateProgress = async (userId: string, ladderName: 'A' | 'B' | 'C' | 'D', solvedCount: number) => {
    const updateKey = `${userId}-${ladderName}`
    setUpdating(updateKey)

    try {
      const { error } = await supabase
        .from('ladder_progress')
        .upsert(
          {
            user_id: userId,
            ladder_name: ladderName,
            solved_count: solvedCount,
            updated_at: new Date().toISOString()
          },
          {
            onConflict: 'user_id,ladder_name'
          }
        )

      if (error) throw error
      await fetchData()
    } catch (error) {
      console.error('Error updating progress:', error)
    } finally {
      setUpdating(null)
    }
  }

  const getProgress = (userId: string, ladderName: 'A' | 'B' | 'C' | 'D') => {
    return ladderProgress.find(p => p.user_id === userId && p.ladder_name === ladderName)?.solved_count || 0
  }

  const ladders = ['A', 'B', 'C', 'D'] as const

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Ladder Management</h2>
              <p className="text-gray-600">Update student progress across all ladders</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {ladders.map((ladder) => {
              const totalSolved = ladderProgress
                .filter(p => p.ladder_name === ladder)
                .reduce((sum, p) => sum + p.solved_count, 0)
              
              return (
                <div key={ladder} className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600 mb-1">
                      Ladder {ladder}
                    </div>
                    <div className="text-sm text-gray-600">
                      {totalSolved} total solved
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Students Progress Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <Users className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Student Progress</h3>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                {ladders.map(ladder => (
                  <th key={ladder} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ladder {ladder}
                  </th>
                ))}
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => {
                const totalSolved = ladders.reduce((sum, ladder) => sum + getProgress(user.id, ladder), 0)
                
                return (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center">
                            <span className="text-sm font-medium text-white">
                              {user.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    {ladders.map(ladder => (
                      <td key={ladder} className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <input
                            type="number"
                            min="0"
                            value={getProgress(user.id, ladder)}
                            onChange={(e) => {
                              const value = Math.max(0, parseInt(e.target.value) || 0)
                              updateProgress(user.id, ladder, value)
                            }}
                            className="w-16 px-2 py-1 text-center border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                          {updating === `${user.id}-${ladder}` && (
                            <Save className="w-4 h-4 text-blue-600 animate-spin" />
                          )}
                        </div>
                      </td>
                    ))}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="text-lg font-semibold text-green-600">
                          {totalSolved}
                        </span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {users.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No students found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}