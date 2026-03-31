'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Feather, Mail, Lock, Eye, EyeOff, Github, Chrome } from 'lucide-react'
import { toast } from 'sonner'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [magicLinkSent, setMagicLinkSent] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Welcome back! 🚀')
      router.push('/dashboard')
      router.refresh()
    }
  }

  const handleMagicLink = async () => {
    if (!email) { toast.error('Enter your email first'); return }
    setLoading(true)
    const { error } = await supabase.auth.signInWithOtp({ email })
    setLoading(false)
    if (error) {
      toast.error(error.message)
    } else {
      setMagicLinkSent(true)
      toast.success('Magic link sent! Check your inbox ✨')
    }
  }

  const handleOAuth = async (provider: 'google' | 'github') => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${location.origin}/auth/callback` },
    })
    if (error) toast.error(error.message)
  }

  return (
    <div className="min-h-screen bg-void flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-nebula-gradient pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-nebula flex items-center justify-center shadow-star">
              <Feather className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-display font-bold text-2xl text-gradient-nebula">thePost</span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-[#e8e8f0] mb-2">Welcome back</h1>
          <p className="text-[#6b6b8a] text-sm">Sign in to continue your cosmic journey</p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8 border border-[#1e1e30]">
          {magicLinkSent ? (
            <div className="text-center py-8">
              <div className="text-5xl mb-4">✉️</div>
              <h2 className="font-display text-xl font-semibold text-[#e8e8f0] mb-2">Check your inbox</h2>
              <p className="text-[#6b6b8a] text-sm">We sent a magic link to <strong className="text-star">{email}</strong></p>
              <button onClick={() => setMagicLinkSent(false)} className="mt-6 text-aurora text-sm hover:underline">
                Try a different method
              </button>
            </div>
          ) : (
            <>
              {/* OAuth Buttons */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <button
                  id="login-google"
                  onClick={() => handleOAuth('google')}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] text-sm font-medium hover:border-nebula/40 hover:bg-[#13131f] transition-all"
                >
                  <Chrome className="w-4 h-4 text-aurora" />
                  Google
                </button>
                <button
                  id="login-github"
                  onClick={() => handleOAuth('github')}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] text-sm font-medium hover:border-nebula/40 hover:bg-[#13131f] transition-all"
                >
                  <Github className="w-4 h-4 text-star" />
                  GitHub
                </button>
              </div>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#1e1e30]" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-[#0d0d14] px-3 text-xs text-[#6b6b8a]">or continue with email</span>
                </div>
              </div>

              {/* Email/Password Form */}
              <form onSubmit={handleEmailLogin} className="space-y-4" id="login-form">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-medium text-[#6b6b8a] mb-1.5 uppercase tracking-wider">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b6b8a]" />
                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] text-sm placeholder:text-[#6b6b8a] focus:outline-none focus:border-nebula/60 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-medium text-[#6b6b8a] mb-1.5 uppercase tracking-wider">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b6b8a]" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Your password"
                      required
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] text-sm placeholder:text-[#6b6b8a] focus:outline-none focus:border-nebula/60 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b6b8a] hover:text-[#e8e8f0] transition-colors"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  id="login-submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-nebula text-white font-medium text-sm hover:bg-nebula/80 transition-all shadow-star disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Signing in…' : 'Sign in'}
                </button>
              </form>

              <button
                onClick={handleMagicLink}
                id="login-magic-link"
                disabled={loading}
                className="w-full mt-3 py-2.5 rounded-xl glass border border-[#1e1e30] text-[#6b6b8a] text-sm hover:text-aurora hover:border-aurora/30 transition-all"
              >
                ✦ Send magic link instead
              </button>
            </>
          )}
        </div>

        <p className="text-center text-[#6b6b8a] text-sm mt-6">
          Don't have an account?{' '}
          <Link href="/auth/register" className="text-aurora hover:text-star transition-colors">
            Sign up free
          </Link>
        </p>
      </div>
    </div>
  )
}
