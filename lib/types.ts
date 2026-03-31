// Database types would be auto-generated here by: supabase gen types typescript

export interface Profile {
  id: string
  username: string
  display_name: string | null
  bio: string | null
  avatar_url: string | null
  website: string | null
  twitter: string | null
  role: 'admin' | 'writer' | 'reader'
  created_at: string
}

export interface Post {
  id: string
  author_id: string
  title: string
  slug: string
  excerpt: string | null
  content: Record<string, unknown>  // Tiptap JSON
  cover_image: string | null
  read_time: number | null
  status: 'draft' | 'published' | 'archived'
  featured: boolean
  views: number
  published_at: string | null
  created_at: string
  updated_at: string
  // Joined fields
  author?: Profile
  tags?: Tag[]
  reaction_count?: number
}

export interface Tag {
  id: string
  name: string
  slug: string
  color: string
}

export interface Comment {
  id: string
  post_id: string
  author_id: string
  parent_id: string | null
  content: string
  is_approved: boolean
  created_at: string
  author?: Profile
  replies?: Comment[]
}

export interface Reaction {
  post_id: string
  user_id: string
  type: 'like' | 'love' | 'fire' | 'clap' | 'mind_blown'
}

export interface Bookmark {
  user_id: string
  post_id: string
  saved_at: string
}
