import React from 'react'
import { format } from 'date-fns'
import { User, Clock } from 'lucide-react'

interface Poll {
  id: string
  title: string
  type: 'choice' | 'number'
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

interface PollResponsesProps {
  poll: Poll
  responses: PollResponse[]
}

export function PollResponses({ poll, responses }: PollResponsesProps) {
  const getResponseText = (response: PollResponse) => {
    if (poll.type === 'choice') {
      const option = poll.poll_options.find(opt => opt.id === response.option_id)
      return option?.text || 'Unknown option'
    } else {
      return response.number_value?.toString() || 'No value'
    }
  }

  return (
    <div className="bg-gray-50 rounded-lg p-6">
      <h5 className="text-md font-semibold text-gray-900 mb-4 flex items-center">
        <User className="w-4 h-4 mr-2" />
        Individual Responses ({responses.length})
      </h5>
      
      <div className="space-y-3 max-h-80 overflow-y-auto">
        {responses.map((response) => (
          <div
            key={response.id}
            className="bg-white rounded-lg p-4 border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-900">
                  {response.users.name}
                </div>
                <div className="text-lg text-blue-600 font-semibold mt-1">
                  {getResponseText(response)}
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center text-sm text-gray-500">
                  <Clock className="w-3 h-3 mr-1" />
                  {format(new Date(response.created_at), 'MMM d, h:mm a')}
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {responses.length === 0 && (
          <div className="text-center py-6 text-gray-500">
            No responses yet
          </div>
        )}
      </div>
    </div>
  )
}