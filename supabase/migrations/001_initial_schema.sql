-- =========================================================
-- thePost — Full Database Schema
-- Run this in the Supabase SQL Editor
-- =========================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- =========================================================
-- PROFILES
-- =========================================================
CREATE TABLE IF NOT EXISTS profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  username      TEXT UNIQUE NOT NULL CHECK (length(username) >= 3 AND username ~ '^[a-z0-9_]+$'),
  display_name  TEXT,
  bio           TEXT,
  avatar_url    TEXT,
  website       TEXT,
  twitter       TEXT,
  role          TEXT DEFAULT 'writer' CHECK (role IN ('admin', 'writer', 'reader')),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on auth user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || LEFT(NEW.id::TEXT, 8)),
    COALESCE(NEW.raw_user_meta_data->>'display_name', 'New Writer')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =========================================================
-- TAGS
-- =========================================================
CREATE TABLE IF NOT EXISTS tags (
  id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name  TEXT UNIQUE NOT NULL,
  slug  TEXT UNIQUE NOT NULL,
  color TEXT DEFAULT '#7c3aed'
);

-- =========================================================
-- POSTS
-- =========================================================
CREATE TABLE IF NOT EXISTS posts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title         TEXT NOT NULL,
  slug          TEXT UNIQUE NOT NULL,
  excerpt       TEXT,
  content       JSONB NOT NULL DEFAULT '{}',
  cover_image   TEXT,
  read_time     INT DEFAULT 1,
  status        TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  featured      BOOL DEFAULT FALSE,
  views         INT DEFAULT 0,
  published_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),

  -- Full-text search vector
  fts           TSVECTOR GENERATED ALWAYS AS (
    to_tsvector('english', title || ' ' || COALESCE(excerpt, ''))
  ) STORED
);

CREATE INDEX IF NOT EXISTS posts_fts_idx ON posts USING GIN(fts);
CREATE INDEX IF NOT EXISTS posts_author_idx ON posts(author_id);
CREATE INDEX IF NOT EXISTS posts_status_idx ON posts(status);
CREATE INDEX IF NOT EXISTS posts_slug_idx ON posts(slug);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS posts_updated_at ON posts;
CREATE TRIGGER posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =========================================================
-- POST TAGS (JOIN)
-- =========================================================
CREATE TABLE IF NOT EXISTS post_tags (
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  tag_id  UUID REFERENCES tags(id)  ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

-- =========================================================
-- COMMENTS
-- =========================================================
CREATE TABLE IF NOT EXISTS comments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id     UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  author_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  parent_id   UUID REFERENCES comments(id) ON DELETE CASCADE,
  content     TEXT NOT NULL CHECK (length(content) > 0 AND length(content) <= 5000),
  is_approved BOOL DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS comments_post_idx ON comments(post_id);

-- =========================================================
-- REACTIONS
-- =========================================================
CREATE TABLE IF NOT EXISTS reactions (
  post_id   UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id   UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type      TEXT NOT NULL CHECK (type IN ('like', 'love', 'fire', 'clap', 'mind_blown')),
  PRIMARY KEY (post_id, user_id, type)
);

-- =========================================================
-- BOOKMARKS
-- =========================================================
CREATE TABLE IF NOT EXISTS bookmarks (
  user_id   UUID REFERENCES profiles(id) ON DELETE CASCADE,
  post_id   UUID REFERENCES posts(id)    ON DELETE CASCADE,
  saved_at  TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, post_id)
);

-- =========================================================
-- NEWSLETTER SUBSCRIBERS
-- =========================================================
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT UNIQUE NOT NULL,
  is_verified   BOOL DEFAULT FALSE,
  token         TEXT,
  subscribed_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================
-- FOLLOWS
-- =========================================================
CREATE TABLE IF NOT EXISTS follows (
  follower_id  UUID REFERENCES profiles(id) ON DELETE CASCADE,
  following_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (follower_id, following_id),
  CHECK (follower_id != following_id)
);

-- =========================================================
-- ROW LEVEL SECURITY (RLS)
-- =========================================================
ALTER TABLE profiles              ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_tags             ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments              ENABLE ROW LEVEL SECURITY;
ALTER TABLE reactions             ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks             ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows               ENABLE ROW LEVEL SECURITY;

-- PROFILES policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT USING (TRUE);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- POSTS policies
CREATE POLICY "Published posts are viewable by everyone"
  ON posts FOR SELECT
  USING (status = 'published' OR auth.uid() = author_id);

CREATE POLICY "Authors can insert their own posts"
  ON posts FOR INSERT
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their own posts"
  ON posts FOR UPDATE
  USING (auth.uid() = author_id);

CREATE POLICY "Authors can delete their own posts"
  ON posts FOR DELETE
  USING (auth.uid() = author_id);

-- TAGS policies
CREATE POLICY "Tags are viewable by everyone"
  ON tags FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can insert tags"
  ON tags FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- POST_TAGS policies
CREATE POLICY "Post tags are viewable by everyone"
  ON post_tags FOR SELECT USING (TRUE);

CREATE POLICY "Authors can manage post tags"
  ON post_tags FOR ALL
  USING (auth.uid() = (SELECT author_id FROM posts WHERE id = post_id));

-- COMMENTS policies
CREATE POLICY "Approved comments are viewable by everyone"
  ON comments FOR SELECT
  USING (is_approved = TRUE OR auth.uid() = author_id);

CREATE POLICY "Authenticated users can insert comments"
  ON comments FOR INSERT
  WITH CHECK (auth.role() = 'authenticated' AND auth.uid() = author_id);

CREATE POLICY "Authors can update their own comments"
  ON comments FOR UPDATE
  USING (auth.uid() = author_id);

CREATE POLICY "Authors can delete their own comments"
  ON comments FOR DELETE
  USING (auth.uid() = author_id);

-- REACTIONS policies
CREATE POLICY "Reactions are viewable by everyone"
  ON reactions FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can manage their reactions"
  ON reactions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- BOOKMARKS policies
CREATE POLICY "Users can view their own bookmarks"
  ON bookmarks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own bookmarks"
  ON bookmarks FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- FOLLOWS policies
CREATE POLICY "Follows are viewable by everyone"
  ON follows FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can manage their follows"
  ON follows FOR ALL
  USING (auth.uid() = follower_id)
  WITH CHECK (auth.uid() = follower_id);

-- NEWSLETTER policies
CREATE POLICY "Anyone can subscribe to newsletter"
  ON newsletter_subscribers FOR INSERT
  WITH CHECK (TRUE);

-- =========================================================
-- SEED DATA — Default Tags
-- =========================================================
INSERT INTO tags (name, slug, color) VALUES
  ('Technology',  'technology',  '#7c3aed'),
  ('Science',     'science',     '#06b6d4'),
  ('Design',      'design',      '#a78bfa'),
  ('Programming', 'programming', '#f59e0b'),
  ('Writing',     'writing',     '#10b981'),
  ('Philosophy',  'philosophy',  '#ec4899'),
  ('AI',          'ai',          '#3b82f6'),
  ('Space',       'space',       '#8b5cf6')
ON CONFLICT (slug) DO NOTHING;
