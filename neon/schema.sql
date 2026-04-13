-- PromptVault Database Schema for Neon PostgreSQL
-- Run this in your Neon SQL Editor (Console → SQL Editor → New query)

-- ============================================================
-- EXTENSIONS
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pg_trgm; -- for fuzzy text search

-- ============================================================
-- PROFILES TABLE (linked to Clerk user IDs)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,                          -- Clerk user_id (e.g. user_2abc...)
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
  preview TEXT,
  tags TEXT[] DEFAULT '{}',
  tier INTEGER DEFAULT 1 CHECK (tier IN (1, 2, 3)),
  rarity TEXT DEFAULT 'Common' CHECK (rarity IN ('Common', 'Uncommon', 'Rare', 'Legendary')),
  chars INTEGER,
  source_repo TEXT,
  author_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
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

-- Auto-compute preview and chars on insert/update
CREATE OR REPLACE FUNCTION set_asset_computed_fields()
RETURNS TRIGGER AS $$
BEGIN
  NEW.preview := LEFT(NEW.content, 300);
  NEW.chars := LENGTH(NEW.content);
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER asset_computed_fields
  BEFORE INSERT OR UPDATE ON assets
  FOR EACH ROW EXECUTE FUNCTION set_asset_computed_fields();

-- Full text search index
CREATE INDEX IF NOT EXISTS assets_search_idx ON assets
  USING GIN(to_tsvector('english', title || ' ' || platform || ' ' || COALESCE(content, '')));

-- Regular indexes
CREATE INDEX IF NOT EXISTS assets_type_idx ON assets(type);
CREATE INDEX IF NOT EXISTS assets_tier_idx ON assets(tier);
CREATE INDEX IF NOT EXISTS assets_platform_idx ON assets(platform);
CREATE INDEX IF NOT EXISTS assets_approved_idx ON assets(is_approved);

-- ============================================================
-- SAVES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS saves (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  asset_id UUID REFERENCES assets(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, asset_id)
);

-- ============================================================
-- LIKES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS likes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  asset_id UUID REFERENCES assets(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, asset_id)
);

-- ============================================================
-- AI SEARCH LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_searches (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
  query TEXT NOT NULL,
  results_count INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- FUNCTIONS — update save/like counts
-- ============================================================
CREATE OR REPLACE FUNCTION update_asset_saves()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE assets SET saves = saves + 1 WHERE id = NEW.asset_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE assets SET saves = GREATEST(saves - 1, 0) WHERE id = OLD.asset_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER asset_saves_trigger
  AFTER INSERT OR DELETE ON saves
  FOR EACH ROW EXECUTE FUNCTION update_asset_saves();

CREATE OR REPLACE FUNCTION update_asset_likes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE assets SET likes = likes + 1 WHERE id = NEW.asset_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE assets SET likes = GREATEST(likes - 1, 0) WHERE id = OLD.asset_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER asset_likes_trigger
  AFTER INSERT OR DELETE ON likes
  FOR EACH ROW EXECUTE FUNCTION update_asset_likes();
