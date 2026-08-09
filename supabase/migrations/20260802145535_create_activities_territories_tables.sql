/*
# Create activities and territories tables for FitFreak map tracking

1. New Tables
- `activities`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users, defaults to authenticated user)
  - `mode` (text: walking, running, cycling)
  - `status` (text: active, paused, completed)
  - `distance_m` (numeric, total distance in meters)
  - `duration_s` (int, total time in seconds)
  - `calories` (numeric, calories burned)
  - `steps` (int, estimated steps)
  - `avg_speed` (numeric, average speed in m/s)
  - `xp_earned` (int, XP from this activity)
  - `coins_earned` (int, coins from this activity)
  - `captured_area_sqm` (numeric, territory area in sq meters)
  - `path` (jsonb, array of {lat, lng, timestamp, speed} points)
  - `started_at` (timestamptz)
  - `ended_at` (timestamptz, nullable)

- `territories`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users, defaults to authenticated user)
  - `activity_id` (uuid, references activities, nullable)
  - `polygon` (jsonb, GeoJSON polygon of captured territory)
  - `area_sqm` (numeric, area in square meters)
  - `color` (text, gradient color name)
  - `xp_earned` (int)
  - `coins_earned` (int)
  - `created_at` (timestamptz)

2. Security
- Enable RLS on both tables.
- Owner-scoped CRUD: authenticated users can only access their own rows.
- user_id defaults to auth.uid() so inserts work without client passing it.
*/

CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  mode text NOT NULL DEFAULT 'walking',
  status text NOT NULL DEFAULT 'active',
  distance_m numeric NOT NULL DEFAULT 0,
  duration_s int NOT NULL DEFAULT 0,
  calories numeric NOT NULL DEFAULT 0,
  steps int NOT NULL DEFAULT 0,
  avg_speed numeric NOT NULL DEFAULT 0,
  xp_earned int NOT NULL DEFAULT 0,
  coins_earned int NOT NULL DEFAULT 0,
  captured_area_sqm numeric NOT NULL DEFAULT 0,
  path jsonb NOT NULL DEFAULT '[]'::jsonb,
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz
);

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_activities" ON activities;
CREATE POLICY "select_own_activities"
ON activities FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_activities" ON activities;
CREATE POLICY "insert_own_activities"
ON activities FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_activities" ON activities;
CREATE POLICY "update_own_activities"
ON activities FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_activities" ON activities;
CREATE POLICY "delete_own_activities"
ON activities FOR DELETE
TO authenticated USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS territories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_id uuid REFERENCES activities(id) ON DELETE SET NULL,
  polygon jsonb NOT NULL,
  area_sqm numeric NOT NULL DEFAULT 0,
  color text NOT NULL DEFAULT 'blue',
  xp_earned int NOT NULL DEFAULT 0,
  coins_earned int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE territories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_territories" ON territories;
CREATE POLICY "select_own_territories"
ON territories FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_territories" ON territories;
CREATE POLICY "insert_own_territories"
ON territories FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_territories" ON territories;
CREATE POLICY "update_own_territories"
ON territories FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_territories" ON territories;
CREATE POLICY "delete_own_territories"
ON territories FOR DELETE
TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_activities_user_id ON activities(user_id);
CREATE INDEX IF NOT EXISTS idx_territories_user_id ON territories(user_id);
