/*
  # Add Demo Accounts

  1. Demo Users
    - Admin account: admin@example.com (password: password123)
    - Student account: student@example.com (password: password123)
  
  2. Security
    - These are demo accounts for testing purposes
    - In production, these should be removed or changed
*/

-- Insert demo users into auth.users (this simulates Supabase auth)
-- Note: In a real Supabase environment, users are created through the auth API
-- This migration adds the user profiles that correspond to demo accounts

-- Insert demo user profiles
INSERT INTO users (id, email, name, role) VALUES 
  ('550e8400-e29b-41d4-a716-446655440001', 'admin@example.com', 'Demo Admin', 'admin'),
  ('550e8400-e29b-41d4-a716-446655440002', 'student@example.com', 'Demo Student', 'student')
ON CONFLICT (email) DO NOTHING;

-- Add some sample ladder progress for the demo student
INSERT INTO ladder_progress (user_id, ladder_name, solved_count) VALUES 
  ('550e8400-e29b-41d4-a716-446655440002', 'A', 15),
  ('550e8400-e29b-41d4-a716-446655440002', 'B', 8),
  ('550e8400-e29b-41d4-a716-446655440002', 'C', 3),
  ('550e8400-e29b-41d4-a716-446655440002', 'D', 0)
ON CONFLICT (user_id, ladder_name) DO NOTHING;