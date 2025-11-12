/*
  # Add User Preferences Table

  1. New Tables
    - `user_preferences`
      - `id` (uuid, primary key)
      - `user_id` (text) - User identifier
      - `theme` (text) - Theme mode: light or dark
      - `font_size` (text) - Font size: small, medium, or large
      - `email_notifications` (boolean) - Email notification preference
      - `push_notifications` (boolean) - Push notification preference
      - `weekly_reports` (boolean) - Weekly report preference
      - `language` (text) - Preferred language
      - `timezone` (text) - Preferred timezone
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on user_preferences table
    - Add policies for authenticated users to manage their preferences

  Important Notes:
    1. Stores user preferences for theme, notifications, and regional settings
    2. Each user can have one preference record
    3. Default values provided for new users
*/

CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text UNIQUE NOT NULL,
  theme text NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  font_size text NOT NULL DEFAULT 'medium' CHECK (font_size IN ('small', 'medium', 'large')),
  email_notifications boolean DEFAULT true,
  push_notifications boolean DEFAULT true,
  weekly_reports boolean DEFAULT false,
  language text DEFAULT 'en-US',
  timezone text DEFAULT 'UTC-5',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all preferences"
  ON user_preferences FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert preferences"
  ON user_preferences FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update preferences"
  ON user_preferences FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete preferences"
  ON user_preferences FOR DELETE
  TO authenticated
  USING (true);

INSERT INTO user_preferences (user_id, theme, font_size) VALUES
  ('demo-user', 'light', 'medium')
ON CONFLICT (user_id) DO NOTHING;