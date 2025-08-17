import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Trophy, Medal, Award, TrendingUp, Crown } from 'lucide-react'

interface LadderProgress {
  id: string
  user_id: string
  ladder_name: 'A' | 'B' | 'C' | 'D'
  solved_count: number
  users: {
    name: string
  }
}

interface LeaderboardEntry {
  userId: string
  name: string
  ladderA: number
  ladderB: number
  ladderC: number
  ladderD: number
  total: number
  rank: number
}

export function Leaderboard() {
  const [ladderProgress, setLadderProgress] = useState<LadderProgress[]>([])
  const [selectedLadder, setSelectedLadder] = useState<'A' | 'B' | 'C' | 'D' | 'ALL'>('ALL')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLeaderboard()

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('ladder_progress_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'ladder_progress'
        },
        () => {
          fetchLeaderboard()
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const fetchLeaderboard = async () => {
    try {
      const { data, error } = await supabase
        .from('ladder_progress')
        .select(`
          *,
          users (
            name
          )
        `)

      if (error) throw error

      setLadderProgress(data || [])
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const getLeaderboardData = (): LeaderboardEntry[] => {
    const userMap = new Map<string, LeaderboardEntry>()

    // Initialize all users
    ladderProgress.forEach(progress => {
      if (!userMap.has(progress.user_id)) {
        userMap.set(progress.user_id, {
          userId: progress.user_id,
          name: progress.users.name,
          ladderA: 0,
          ladderB: 0,
          ladderC: 0,
          ladderD: 0,
          total: 0,
          rank: 0
        })
      }

      const entry = userMap.get(progress.user_id)!
      entry[`ladder${progress.ladder_name}` as keyof LeaderboardEntry] = progress.solved_count as any
    })

    // Calculate totals and sort
    const entries = Array.from(userMap.values()).map(entry => ({
      ...entry,
      total: entry.ladderA + entry.ladderB + entry.ladderC + entry.ladderD
    }))

    if (selectedLadder === 'ALL') {
      entries.sort((a, b) => b.total - a.total)
    } else {
      entries.sort((a, b) => {
        const ladderKey = `ladder${selectedLadder}` as keyof LeaderboardEntry
        return (b[ladderKey] as number) - (a[ladderKey] as number)
      })
    }

    // Assign ranks
    entries.forEach((entry, index) => {
      entry.rank = index + 1
    })

    return entries
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" />
      case 2:
        return <Trophy className="w-6 h-6 text-gray-400" />
      case 3:
        return <Medal className="w-6 h-6 text-amber-600" />
      default:
        return <Award className="w-6 h-6 text-blue-500" />
    }
  }

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-100 to-yellow-200 border-yellow-300'
      case 2:
        return 'bg-gradient-to-r from-gray-100 to-gray-200 border-gray-300'
      case 3:
        return 'bg-gradient-to-r from-amber-100 to-amber-200 border-amber-300'
      default:
        return 'bg-white border-gray-200'
    }
  }

  const ladders = ['ALL', 'A', 'B', 'C', 'D'] as const
  const leaderboardData = getLeaderboardData()

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Leaderboard</h2>
              <p className="text-gray-600">Student rankings across all ladders</p>
            </div>
          </div>

          <div className="flex space-x-1">
            {ladders.map(ladder => (
              <button
                key={ladder}
                onClick={() => setSelectedLadder(ladder)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedLadder === ladder
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {ladder === 'ALL' ? 'All Ladders' : `Ladder ${ladder}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="space-y-3">
          {leaderboardData.map((entry) => {
            const displayValue = selectedLadder === 'ALL' 
              ? entry.total 
              : entry[`ladder${selectedLadder}` as keyof LeaderboardEntry] as number

            return (
              <div
                key={entry.userId}
                className={`p-4 rounded-lg border-2 transition-all hover:shadow-md ${getRankBg(entry.rank)}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white border-2 border-gray-200">
                      {getRankIcon(entry.rank)}
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-lg font-semibold text-gray-900">
                          {entry.name}
                        </span>
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full font-medium">
                          Rank #{entry.rank}
                        </span>
                      </div>
                      
                      {selectedLadder === 'ALL' ? (
                        <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                          <span>A: {entry.ladderA}</span>
                          <span>B: {entry.ladderB}</span>
                          <span>C: {entry.ladderC}</span>
                          <span>D: {entry.ladderD}</span>
                        </div>
                      ) : (
                        <div className="text-sm text-gray-600 mt-1">
                          Problems solved in Ladder {selectedLadder}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                      <span className="text-2xl font-bold text-green-600">
                        {displayValue}
                      </span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {selectedLadder === 'ALL' ? 'Total Solved' : 'Problems'}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}

          {leaderboardData.length === 0 && (
            <div className="text-center py-12">
              <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Progress Yet</h3>
              <p className="text-gray-500">Start solving problems to appear on the leaderboard!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}