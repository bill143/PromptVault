-- PromptVault Database Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PROFILES TABLE (extends Supabase auth.users)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  subscription_tier INTEGER DEFAULT 1 CHECK (subscription_tier IN (1, 2, 3)),
  industries TEXT[] DEFAULT '{}',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  onboarding_complete BOOLEAN DEFAULT FALSE,
  uploads_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ASSETS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS assets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  platform TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN (
    'System Prompt', 'Agent', 'Agent Loop', 'Tool Definition',
    'Skill', 'Workflow', 'Hook', 'Plugin', 'Instruction', 'Rule'
  )),
  content TEXT NOT NULL,
  preview TEXT GENERATED ALWAYS AS (LEFT(content, 300)) STORED,
  tags TEXT[] DEFAULT '{}',
  tier INTEGER DEFAULT 1 CHECK (tier IN (1, 2, 3)),
  rarity TEXT DEFAULT 'Common' CHECK (rarity IN ('Common', 'Uncommon', 'Rare', 'Legendary')),
  chars INTEGER GENERATED ALWAYS AS (LENGTH(content)) STORED,
  source_repo TEXT,
  author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  author_name TEXT,
  likes INTEGER DEFAULT 0,
  saves INTEGER DEFAULT 0,
  downloads INTEGER DEFAULT 0,
  vscode_installable BOOLEAN DEFAULT FALSE,
  vscode_install_url TEXT,
  is_approved BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Full text search index
CREATE INDEX IF NOT EXISTS assets_search_idx ON assets
  USING GIN(to_tsvector('english', title || ' ' || platform || ' ' || content));
CREATE INDEX IF NOT EXISTS assets_type_idx ON assets(type);
CREATE INDEX IF NOT EXISTS assets_tier_idx ON assets(tier);
CREATE INDEX IF NOT EXISTS assets_platform_idx ON assets(platform);

-- ============================================================
-- SAVES TABLE (user bookmarks)
-- ============================================================
CREATE TABLE IF NOT EXISTS saves (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  asset_id UUID REFERENCES assets(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, asset_id)
);

-- ============================================================
-- LIKES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS likes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  asset_id UUID REFERENCES assets(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, asset_id)
);

-- ============================================================
-- AI SEARCH LOGS (for analytics)
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_searches (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  query TEXT NOT NULL,
  results_count INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Profiles: users can only read/update their own
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Assets: tier-based access
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "assets_select" ON assets FOR SELECT USING (
  is_approved = TRUE AND (
    tier = 1 OR
    (tier = 2 AND EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND subscription_tier >= 2
    )) OR
    (tier = 3 AND EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND subscription_tier >= 3
    ))
  )
);
CREATE POLICY "assets_insert" ON assets FOR INSERT WITH CHECK (
  auth.uid() IS NOT NULL AND author_id = auth.uid()
);

-- Saves: users manage their own
ALTER TABLE saves ENABLE ROW LEVEL SECURITY;
CREATE POLICY "saves_all" ON saves FOR ALL USING (auth.uid() = user_id);

-- Likes: users manage their own
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "likes_all" ON likes FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Update asset save count
CREATE OR REPLACE FUNCTION update_asset_saves()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE assets SET saves = saves + 1 WHERE id = NEW.asset_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE assets SET saves = saves - 1 WHERE id = OLD.asset_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER asset_saves_trigger
  AFTER INSERT OR DELETE ON saves
  FOR EACH ROW EXECUTE FUNCTION update_asset_saves();

-- Update asset like count
CREATE OR REPLACE FUNCTION update_asset_likes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE assets SET likes = likes + 1 WHERE id = NEW.asset_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE assets SET likes = likes - 1 WHERE id = OLD.asset_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER asset_likes_trigger
  AFTER INSERT OR DELETE ON likes
  FOR EACH ROW EXECUTE FUNCTION update_asset_likes();
