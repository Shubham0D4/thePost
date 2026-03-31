'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { User, Link2, Twitter, Save, Upload, Loader2, AlertTriangle } from 'lucide-react'
import Image from 'next/image'
import { useDropzone } from 'react-dropzone'

interface Profile {
  id: string
  username: string
  display_name: string | null
  bio: string | null
  avatar_url: string | null
  website: string | null
  twitter: string | null
  role: string
}

export default function SettingsPage() {
  const supabase = createClient()
  const router = useRouter()

  const [profile, setProfile] = useState<Profile | null>(null)
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [website, setWebsite] = useState('')
  const [twitter, setTwitter] = useState('')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login'); return }

      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (data) {
        setProfile(data)
        setDisplayName(data.display_name ?? '')
        setBio(data.bio ?? '')
        setWebsite(data.website ?? '')
        setTwitter(data.twitter ?? '')
        setAvatarUrl(data.avatar_url)
      }
      setLoading(false)
    }
    load()
  }, [supabase, router])

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    formData.append('bucket', 'avatars')
    const res = await fetch('/api/upload', { method: 'POST', body: formData })
    const json = await res.json()
    if (json.url) {
      setAvatarUrl(json.url)
      toast.success('Avatar uploaded!')
    } else {
      toast.error(json.error ?? 'Upload failed')
    }
    setUploading(false)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
  })

  const handleSave = async () => {
    if (!profile) return
    setSaving(true)
    const { error } = await supabase.from('profiles').update({
      display_name: displayName.trim() || null,
      bio: bio.trim() || null,
      website: website.trim() || null,
      twitter: twitter.trim() || null,
      avatar_url: avatarUrl,
    }).eq('id', profile.id)

    setSaving(false)
    if (error) toast.error(error.message)
    else toast.success('Profile updated ✦')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-nebula animate-spin" />
      </div>
    )
  }

  const initials = (displayName || profile?.username || 'U')[0].toUpperCase()

  return (
    <div className="min-h-screen bg-void">
      <Navbar />
      <main className="pt-24 pb-20 px-4 max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-[#e8e8f0]">Settings</h1>
          <p className="text-[#6b6b8a] mt-1 text-sm">Manage your profile and account preferences</p>
        </div>

        {/* Profile Section */}
        <div className="glass rounded-2xl border border-[#1e1e30] p-6 mb-6">
          <h2 className="font-display font-semibold text-[#e8e8f0] mb-6 flex items-center gap-2">
            <User className="w-4 h-4 text-star" /> Profile
          </h2>

          {/* Avatar */}
          <div className="flex items-center gap-5 mb-6">
            <div className="relative">
              {avatarUrl ? (
                <Image src={avatarUrl} alt="Avatar" width={80} height={80} className="rounded-full object-cover" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-nebula/20 flex items-center justify-center text-2xl text-star font-bold">
                  {initials}
                </div>
              )}
              {uploading && (
                <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                  <Loader2 className="w-5 h-5 text-white animate-spin" />
                </div>
              )}
            </div>
            <div
              {...getRootProps()}
              className={`flex-1 border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors
                ${isDragActive ? 'border-nebula bg-nebula/10' : 'border-[#1e1e30] hover:border-nebula/50 hover:bg-nebula/5'}`}
            >
              <input {...getInputProps()} />
              <Upload className="w-5 h-5 text-[#6b6b8a] mx-auto mb-1" />
              <p className="text-xs text-[#6b6b8a]">
                {isDragActive ? 'Drop image here' : 'Click or drag to upload avatar'}
              </p>
              <p className="text-xs text-[#6b6b8a]/60 mt-0.5">PNG, JPG, WebP — max 10MB</p>
            </div>
          </div>

          {/* Fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-[#6b6b8a] mb-1.5 font-medium">Username</label>
              <input
                value={profile?.username ?? ''}
                disabled
                className="w-full px-4 py-2.5 rounded-xl bg-[#0d0d14]/50 border border-[#1e1e30] text-[#6b6b8a] text-sm cursor-not-allowed"
              />
              <p className="text-xs text-[#6b6b8a]/60 mt-1">Username cannot be changed</p>
            </div>
            <div>
              <label className="block text-xs text-[#6b6b8a] mb-1.5 font-medium">Display Name</label>
              <input
                id="settings-display-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] text-sm placeholder:text-[#6b6b8a] focus:outline-none focus:border-nebula/60 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6b6b8a] mb-1.5 font-medium">Bio</label>
              <textarea
                id="settings-bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell the world about yourself…"
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] text-sm placeholder:text-[#6b6b8a] focus:outline-none focus:border-nebula/60 transition-colors resize-none"
              />
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="glass rounded-2xl border border-[#1e1e30] p-6 mb-6">
          <h2 className="font-display font-semibold text-[#e8e8f0] mb-6 flex items-center gap-2">
            <Link2 className="w-4 h-4 text-aurora" /> Social Links
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-[#6b6b8a] mb-1.5 font-medium">Website</label>
              <input
                id="settings-website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://your-site.com"
                type="url"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] text-sm placeholder:text-[#6b6b8a] focus:outline-none focus:border-nebula/60 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6b6b8a] mb-1.5 font-medium flex items-center gap-1.5">
                <Twitter className="w-3.5 h-3.5" /> Twitter / X Handle
              </label>
              <div className="flex">
                <span className="px-3 py-2.5 bg-[#0d0d14] border border-r-0 border-[#1e1e30] rounded-l-xl text-[#6b6b8a] text-sm">@</span>
                <input
                  id="settings-twitter"
                  value={twitter}
                  onChange={(e) => setTwitter(e.target.value)}
                  placeholder="username"
                  className="flex-1 px-4 py-2.5 rounded-r-xl bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] text-sm placeholder:text-[#6b6b8a] focus:outline-none focus:border-nebula/60 transition-colors"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="glass rounded-2xl border border-red-500/20 p-6 mb-8">
          <h2 className="font-display font-semibold text-red-400 mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Danger Zone
          </h2>
          <p className="text-sm text-[#6b6b8a] mb-4">Once you delete your account, there is no going back. All your posts and data will be permanently removed.</p>
          <button
            className="px-4 py-2 rounded-xl border border-red-500/30 text-red-400 text-sm hover:bg-red-500/10 transition-colors"
            onClick={() => toast.error('Account deletion requires contacting support')}
          >
            Delete Account
          </button>
        </div>

        {/* Save */}
        <button
          id="settings-save"
          onClick={handleSave}
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-nebula text-white font-medium hover:bg-nebula/80 transition-all shadow-star disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </main>
      <Footer />
    </div>
  )
}
