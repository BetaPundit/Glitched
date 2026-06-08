-- Profiles: extended user data + subscription status
CREATE TABLE IF NOT EXISTS profiles (
  id                     uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email                  text,
  plan                   text NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro')),
  plan_expires_at        timestamptz,
  stripe_customer_id     text UNIQUE,
  stripe_subscription_id text UNIQUE,
  created_at             timestamptz NOT NULL DEFAULT now(),
  updated_at             timestamptz NOT NULL DEFAULT now()
);

-- Presets: system + user-created effect stacks
CREATE TABLE IF NOT EXISTS presets (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,
  description   text,
  thumbnail_url text,
  layers_json   jsonb NOT NULL,
  premium       boolean NOT NULL DEFAULT false,
  category      text CHECK (category IN ('stretch', 'glitch', 'chromatic', 'sort', 'mixed')),
  created_by    uuid REFERENCES profiles(id) ON DELETE SET NULL,
  usage_count   integer NOT NULL DEFAULT 0,
  is_public     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Shares: public share records
CREATE TABLE IF NOT EXISTS shares (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES profiles(id) ON DELETE SET NULL,
  result_image_url text NOT NULL,
  layers_json      jsonb,
  view_count       integer NOT NULL DEFAULT 0,
  is_public        boolean NOT NULL DEFAULT true,
  created_at       timestamptz NOT NULL DEFAULT now()
);

-- Usage events: quota tracking
CREATE TABLE IF NOT EXISTS usage_events (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid REFERENCES profiles(id) ON DELETE CASCADE,
  event_type  text NOT NULL CHECK (event_type IN ('upload', 'export', 'share')),
  metadata    jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Auto-create profile on new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE handle_new_user();

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own profile"   ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

ALTER TABLE presets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone views public presets" ON presets FOR SELECT USING (is_public = true);
CREATE POLICY "Users manage own presets"    ON presets FOR ALL USING (created_by = auth.uid());

ALTER TABLE shares ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone views public shares" ON shares FOR SELECT USING (is_public = true);
CREATE POLICY "Users insert own shares"    ON shares FOR INSERT WITH CHECK (user_id = auth.uid() OR user_id IS NULL);
CREATE POLICY "Users view own shares"      ON shares FOR SELECT USING (user_id = auth.uid());

ALTER TABLE usage_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users insert own events" ON usage_events FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users view own events"   ON usage_events FOR SELECT USING (user_id = auth.uid());

-- Daily upload count helper
CREATE OR REPLACE FUNCTION get_daily_uploads(p_user_id uuid)
RETURNS integer AS $$
  SELECT COUNT(*)::integer
  FROM usage_events
  WHERE user_id = p_user_id
    AND event_type = 'upload'
    AND created_at > now() - interval '1 day';
$$ LANGUAGE sql SECURITY DEFINER;
