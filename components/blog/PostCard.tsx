import Link from 'next/link'
import Image from 'next/image'
import { Eye, Clock, Heart } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface Tag {
  id: string
  name: string
  color: string
}

interface Author {
  username: string
  display_name: string | null
  avatar_url: string | null
}

interface PostCardProps {
  id: string
  title: string
  slug: string
  excerpt: string | null
  cover_image: string | null
  read_time: number | null
  views: number
  published_at: string | null
  created_at: string
  author?: Author
  tags?: Tag[]
  reaction_count?: number
  featured?: boolean
}

export function PostCard({
  title,
  slug,
  excerpt,
  cover_image,
  read_time,
  views,
  published_at,
  created_at,
  author,
  tags,
  reaction_count = 0,
  featured = false,
}: PostCardProps) {
  const date = published_at ?? created_at
  const timeAgo = formatDistanceToNow(new Date(date), { addSuffix: true })

  return (
    <article className={`glass rounded-2xl border border-[#1e1e30] overflow-hidden card-nebula group ${featured ? 'aurora-border' : ''}`}>
      {cover_image && (
        <Link href={`/blog/${slug}`} className="block overflow-hidden h-48 relative">
          <Image
            src={cover_image}
            alt={title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {featured && (
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-nebula/90 text-white text-xs font-medium backdrop-blur-sm">
              ✦ Featured
            </div>
          )}
        </Link>
      )}

      <div className="p-5">
        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {tags.slice(0, 3).map((tag) => (
              <Link
                key={tag.id}
                href={`/blog/tag/${tag.name.toLowerCase()}`}
                className="text-xs px-2 py-0.5 rounded-full transition-opacity hover:opacity-80"
                style={{ backgroundColor: `${tag.color}20`, color: tag.color, border: `1px solid ${tag.color}40` }}
              >
                {tag.name}
              </Link>
            ))}
          </div>
        )}

        {/* Title */}
        <Link href={`/blog/${slug}`}>
          <h2 className="font-display font-bold text-lg text-[#e8e8f0] mb-2 line-clamp-2 group-hover:text-star transition-colors leading-snug">
            {title}
          </h2>
        </Link>

        {/* Excerpt */}
        {excerpt && (
          <p className="text-[#6b6b8a] text-sm leading-relaxed line-clamp-2 mb-4">
            {excerpt}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-[#1e1e30]">
          {/* Author */}
          <div className="flex items-center gap-2">
            {author?.avatar_url ? (
              <Image
                src={author.avatar_url}
                alt={author.display_name ?? author.username}
                width={24}
                height={24}
                className="rounded-full object-cover"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-nebula/20 flex items-center justify-center text-xs text-star font-bold">
                {(author?.display_name ?? author?.username ?? 'A')[0].toUpperCase()}
              </div>
            )}
            <span className="text-xs text-[#6b6b8a]">
              {author?.display_name ?? author?.username ?? 'Anonymous'}
            </span>
            <span className="text-[#2a2a3c] text-xs">·</span>
            <span className="text-xs text-[#6b6b8a]">{timeAgo}</span>
          </div>

          {/* Meta */}
          <div className="flex items-center gap-3 text-xs text-[#6b6b8a]">
            {read_time && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {read_time}m
              </span>
            )}
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {views.toLocaleString()}
            </span>
            {reaction_count > 0 && (
              <span className="flex items-center gap-1">
                <Heart className="w-3 h-3" />
                {reaction_count}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
