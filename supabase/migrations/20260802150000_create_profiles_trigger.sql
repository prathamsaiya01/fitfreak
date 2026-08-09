-- Create trigger to auto-create a profiles row for every new auth.user

-- Function: creates a profile with sane defaults when a new auth.users row is inserted
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Attempt to derive a username from user_metadata or email, fallback to 'FitFreak'
  INSERT INTO public.profiles (id, username, avatar_url, level, xp, coins, total_steps, total_calories, total_distance, streak, created_at)
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(NEW.user_metadata->>'username', ''),
      NULLIF(split_part(NEW.email, '@', 1), ''),
      'FitFreak'
    ),
    COALESCE(NEW.user_metadata->>'avatar_url', NULL),
    1, 0, 0, 0, 0, 0, 0, now()
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users to call the function after insert
DROP TRIGGER IF EXISTS create_profile_on_auth_user ON auth.users;
CREATE TRIGGER create_profile_on_auth_user
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();
