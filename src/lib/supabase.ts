import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseKey)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          role: 'admin' | 'student'
          created_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          role?: 'admin' | 'student'
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          role?: 'admin' | 'student'
          created_at?: string
        }
      }
      polls: {
        Row: {
          id: string
          title: string
          type: 'choice' | 'number'
          created_by: string
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          type: 'choice' | 'number'
          created_by: string
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          type?: 'choice' | 'number'
          created_by?: string
          created_at?: string
        }
      }
      poll_options: {
        Row: {
          id: string
          poll_id: string
          text: string
          created_at: string
        }
        Insert: {
          id?: string
          poll_id: string
          text: string
          created_at?: string
        }
        Update: {
          id?: string
          poll_id?: string
          text?: string
          created_at?: string
        }
      }
      poll_responses: {
        Row: {
          id: string
          poll_id: string
          user_id: string
          option_id: string | null
          number_value: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          poll_id: string
          user_id: string
          option_id?: string | null
          number_value?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          poll_id?: string
          user_id?: string
          option_id?: string | null
          number_value?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      ladder_progress: {
        Row: {
          id: string
          user_id: string
          ladder_name: 'A' | 'B' | 'C' | 'D'
          solved_count: number
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          ladder_name: 'A' | 'B' | 'C' | 'D'
          solved_count?: number
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          ladder_name?: 'A' | 'B' | 'C' | 'D'
          solved_count?: number
          updated_at?: string
        }
      }
    }
  }
}