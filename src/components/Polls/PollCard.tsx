import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { PollChart } from './PollChart'
import { PollResponses } from './PollResponses'
import { BarChart3, Users, Hash } from 'lucide-react'
import { format } from 'date-fns'

interface Poll {
  id: string
  title: string
  type: 'choice' | 'number'
  created_at: string
  created_by: string
  poll_options: Array<{
    id: string
    text: string
  }>
}

interface PollResponse {
  id: string
  user_id: string
  option_id: string | null
  number_value: number | null
  created_at: string
  users: {
    name: string
  }
}

interface PollCardProps {
  poll: Poll
}

export function PollCard({ poll }: PollCardProps) {
  const { profile } = useAuth()
  const [responses, setResponses] = useState<PollResponse[]>([])
  const [userResponse, setUserResponse] = useState<PollResponse | null>(null)
  const [selectedOption, setSelectedOption] = useState('')
  const [numberValue, setNumberValue] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchResponses()
    
    // Subscribe to real-time updates
    const subscription = supabase
      .channel(`poll_${poll.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'poll_responses',
          filter: `poll_id=eq.${poll.id}`
        },
        () => {
          fetchResponses()
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [poll.id])

  const fetchResponses = async () => {
    const { data, error } = await supabase
      .from('poll_responses')
      .select(`
        *,
        users (
          name
        )
      `)
      .eq('poll_id', poll.id)

    if (error) {
      console.error('Error fetching responses:', error)
      return
    }

    setResponses(data || [])
    
    // Find user's response
    const userResp = data?.find(r => r.user_id === profile?.id)
    setUserResponse(userResp || null)
    
    if (userResp) {
      if (poll.type === 'choice') {
        setSelectedOption(userResp.option_id || '')
      } else {
        setNumberValue(userResp.number_value?.toString() || '')
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return

    setLoading(true)
    
    try {
      const responseData = {
        poll_id: poll.id,
        user_id: profile.id,
        option_id: poll.type === 'choice' ? selectedOption : null,
        number_value: poll.type === 'number' ? parseInt(numberValue) : null,
        updated_at: new Date().toISOString()
      }

      if (userResponse) {
        // Update existing response
        const { error } = await supabase
          .from('poll_responses')
          .update(responseData)
          .eq('id', userResponse.id)

        if (error) throw error
      } else {
        // Create new response
        const { error } = await supabase
          .from('poll_responses')
          .insert([responseData])

        if (error) throw error
      }
    } catch (error) {
      console.error('Error submitting response:', error)
    } finally {
      setLoading(false)
    }
  }

  const totalResponses = responses.length

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {poll.title}
            </h3>
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <div className="flex items-center space-x-1">
                {poll.type === 'choice' ? (
                  <BarChart3 className="w-4 h-4" />
                ) : (
                  <Hash className="w-4 h-4" />
                )}
                <span className="capitalize">{poll.type} Poll</span>
              </div>
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>{totalResponses} responses</span>
              </div>
              <span>
                {format(new Date(poll.created_at), 'MMM d, yyyy')}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {profile?.role === 'student' && (
          <form onSubmit={handleSubmit} className="mb-6">
            <div className="mb-4">
              {poll.type === 'choice' ? (
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Select your choice:
                  </label>
                  {poll.poll_options.map((option) => (
                    <label
                      key={option.id}
                      className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <input
                        type="radio"
                        name="poll-option"
                        value={option.id}
                        checked={selectedOption === option.id}
                        onChange={(e) => setSelectedOption(e.target.value)}
                        className="mr-3 text-blue-600"
                      />
                      <span className="text-gray-900">{option.text}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <div>
                  <label htmlFor="number-input" className="block text-sm font-medium text-gray-700 mb-3">
                    Enter a number:
                  </label>
                  <input
                    type="number"
                    id="number-input"
                    value={numberValue}
                    onChange={(e) => setNumberValue(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="Enter your number"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || (poll.type === 'choice' && !selectedOption) || (poll.type === 'number' && !numberValue)}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting...' : (userResponse ? 'Update Response' : 'Submit Response')}
            </button>
          </form>
        )}

        {/* Poll Results */}
        <div className="space-y-6">
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Results</h4>
            {totalResponses > 0 ? (
              <PollChart poll={poll} responses={responses} />
            ) : (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No responses yet</p>
              </div>
            )}
          </div>

          {/* Admin can see individual responses */}
          {profile?.role === 'admin' && totalResponses > 0 && (
            <PollResponses poll={poll} responses={responses} />
          )}
        </div>
      </div>
    </div>
  )
}