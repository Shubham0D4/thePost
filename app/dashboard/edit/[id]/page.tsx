import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import EditPostClient from '@/components/editor/EditPostClient'

export default async function EditPostPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: post } = await supabase
    .from('posts')
    .select('*, tags:post_tags(tag_id)')
    .eq('id', params.id)
    .eq('author_id', user.id)
    .single()

  if (!post) notFound()

  const selectedTagIds = post.tags?.map((t: any) => t.tag_id) ?? []

  return (
    <EditPostClient
      postId={post.id}
      initialTitle={post.title}
      initialSlug={post.slug}
      initialContent={post.content}
      initialCoverImage={post.cover_image}
      initialExcerpt={post.excerpt ?? ''}
      initialFeatured={post.featured ?? false}
      initialStatus={post.status as 'draft' | 'published'}
      initialSelectedTags={selectedTagIds}
    />
  )
}
