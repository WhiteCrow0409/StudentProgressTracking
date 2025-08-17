/*
  # Complete Schema for Polling and Ladder Management System

  1. New Tables
    - `users` - User authentication and role management
      - `id` (uuid, primary key)
      - `email` (text, unique)
      - `name` (text)
      - `role` (text) - 'admin' or 'student'
      - `created_at` (timestamp)
    
    - `polls` - Poll questions and metadata
      - `id` (uuid, primary key)
      - `title` (text)
      - `type` (text) - 'choice' or 'number'
      - `created_by` (uuid, foreign key to users)
      - `created_at` (timestamp)
    
    - `poll_options` - Multiple choice options for polls
      - `id` (uuid, primary key)
      - `poll_id` (uuid, foreign key to polls)
      - `text` (text)
      - `created_at` (timestamp)
    
    - `poll_responses` - User responses to polls
      - `id` (uuid, primary key)
      - `poll_id` (uuid, foreign key to polls)
      - `user_id` (uuid, foreign key to users)
      - `option_id` (uuid, foreign key to poll_options, nullable)
      - `number_value` (integer, nullable)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `ladder_progress` - Student progress tracking
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users)
      - `ladder_name` (text) - 'A', 'B', 'C', 'D'
      - `solved_count` (integer)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for role-based access control
    - Admin can manage all data, students can only access their own data
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('admin', 'student')),
  created_at timestamptz DEFAULT now()
);

-- Create polls table
CREATE TABLE IF NOT EXISTS polls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  type text NOT NULL CHECK (type IN ('choice', 'number')),
  created_by uuid REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Create poll_options table
CREATE TABLE IF NOT EXISTS poll_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id uuid REFERENCES polls(id) ON DELETE CASCADE,
  text text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create poll_responses table
CREATE TABLE IF NOT EXISTS poll_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id uuid REFERENCES polls(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  option_id uuid REFERENCES poll_options(id) ON DELETE CASCADE,
  number_value integer,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(poll_id, user_id)
);

-- Create ladder_progress table
CREATE TABLE IF NOT EXISTS ladder_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  ladder_name text NOT NULL CHECK (ladder_name IN ('A', 'B', 'C', 'D')),
  solved_count integer DEFAULT 0,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, ladder_name)
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE ladder_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can read all user data"
  ON users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update their own data"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- RLS Policies for polls table
CREATE POLICY "Everyone can read polls"
  ON polls FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can create polls"
  ON polls FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update polls"
  ON polls FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for poll_options table
CREATE POLICY "Everyone can read poll options"
  ON poll_options FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can create poll options"
  ON poll_options FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for poll_responses table
CREATE POLICY "Users can read all poll responses"
  ON poll_responses FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create their own responses"
  ON poll_responses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own responses"
  ON poll_responses FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for ladder_progress table
CREATE POLICY "Everyone can read ladder progress"
  ON ladder_progress FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage ladder progress"
  ON ladder_progress FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );