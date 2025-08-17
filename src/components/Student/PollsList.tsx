import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { PollCard } from '../Polls/PollCard'
import { Vote, Loader } from 'lucide-react'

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

export function PollsList() {
  const [polls, setPolls] = useState<Poll[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPolls()

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('polls_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'polls'
        },
        () => {
          fetchPolls()
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const fetchPolls = async () => {
    try {
      const { data, error } = await supabase
        .from('polls')
        .select(`
          *,
          poll_options (
            id,
            text
          )
        `)
        .order('created_at', { ascending: false })

      if (error) throw error

      setPolls(data || [])
    } catch (error) {
      console.error('Error fetching polls:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
        <div className="flex items-center justify-center">
          <Loader className="w-8 h-8 text-blue-600 animate-spin" />
          <span className="ml-2 text-gray-600">Loading polls...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {polls.length > 0 ? (
        polls.map((poll) => (
          <PollCard key={poll.id} poll={poll} />
        ))
      ) : (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-12">
          <div className="text-center">
            <Vote className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Polls Available</h3>
            <p className="text-gray-500">Check back later for new polls from your admin!</p>
          </div>
        </div>
      )}
    </div>
  )
}