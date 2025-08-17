import React, { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { Plus, Trash2, Vote, Hash } from 'lucide-react'

export function CreatePoll() {
  const { profile } = useAuth()
  const [formData, setFormData] = useState({
    title: '',
    type: 'choice' as 'choice' | 'number'
  })
  const [options, setOptions] = useState(['', ''])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return

    setLoading(true)
    
    try {
      // Create poll
      const { data: poll, error: pollError } = await supabase
        .from('polls')
        .insert([
          {
            title: formData.title,
            type: formData.type,
            created_by: profile.id
          }
        ])
        .select()
        .single()

      if (pollError) throw pollError

      // Create options for choice polls
      if (formData.type === 'choice' && poll) {
        const validOptions = options.filter(opt => opt.trim() !== '')
        
        if (validOptions.length < 2) {
          throw new Error('Choice polls must have at least 2 options')
        }

        const { error: optionsError } = await supabase
          .from('poll_options')
          .insert(
            validOptions.map(option => ({
              poll_id: poll.id,
              text: option.trim()
            }))
          )

        if (optionsError) throw optionsError
      }

      setSuccess(true)
      // Reset form
      setFormData({ title: '', type: 'choice' })
      setOptions(['', ''])
      
      setTimeout(() => setSuccess(false), 3000)
    } catch (error: any) {
      console.error('Error creating poll:', error)
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  const addOption = () => {
    setOptions([...options, ''])
  }

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index))
    }
  }

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg">
            <Plus className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Create New Poll</h2>
            <p className="text-gray-600">Create choice or number input polls for students</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {success && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
            Poll created successfully!
          </div>
        )}

        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Poll Question/Title
          </label>
          <input
            type="text"
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="Enter your poll question"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Poll Type
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              formData.type === 'choice' 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                type="radio"
                value="choice"
                checked={formData.type === 'choice'}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as 'choice' | 'number' })}
                className="sr-only"
              />
              <div className="flex items-center space-x-3">
                <Vote className="w-6 h-6 text-blue-600" />
                <div>
                  <div className="font-medium text-gray-900">Choice Poll</div>
                  <div className="text-sm text-gray-500">Multiple options to choose from</div>
                </div>
              </div>
            </label>

            <label className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              formData.type === 'number' 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                type="radio"
                value="number"
                checked={formData.type === 'number'}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as 'choice' | 'number' })}
                className="sr-only"
              />
              <div className="flex items-center space-x-3">
                <Hash className="w-6 h-6 text-purple-600" />
                <div>
                  <div className="font-medium text-gray-900">Number Poll</div>
                  <div className="text-sm text-gray-500">Students enter numeric values</div>
                </div>
              </div>
            </label>
          </div>
        </div>

        {formData.type === 'choice' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Poll Options
              </label>
              <button
                type="button"
                onClick={addOption}
                className="inline-flex items-center space-x-2 text-sm text-blue-600 hover:text-blue-800"
              >
                <Plus className="w-4 h-4" />
                <span>Add Option</span>
              </button>
            </div>
            
            <div className="space-y-3">
              {options.map((option, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(index)}
                      className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !formData.title.trim() || (formData.type === 'choice' && options.filter(opt => opt.trim() !== '').length < 2)}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating Poll...' : 'Create Poll'}
        </button>
      </form>
    </div>
  )
}