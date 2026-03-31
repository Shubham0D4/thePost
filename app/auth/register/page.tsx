'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Feather, Mail, Lock, User, Eye, EyeOff, Github, Chrome } from 'lucide-react'
import { toast } from 'sonner'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username, display_name: username },
        emailRedirectTo: `${location.origin}/auth/callback`,
      },
    })
    setLoading(false)
    if (error) {
      toast.error(error.message)
    } else {
      setDone(true)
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
      <div className="absolute inset-0 bg-nebula-gradient pointer-events-none" />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-nebula flex items-center justify-center shadow-star">
              <Feather className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-2xl text-gradient-nebula">thePost</span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-[#e8e8f0] mb-2">Join the cosmos</h1>
          <p className="text-[#6b6b8a] text-sm">Create your account and start writing</p>
        </div>

        <div className="glass rounded-2xl p-8 border border-[#1e1e30]">
          {done ? (
            <div className="text-center py-8">
              <div className="text-5xl mb-4">🚀</div>
              <h2 className="font-display text-xl font-semibold text-[#e8e8f0] mb-2">Check your email!</h2>
              <p className="text-[#6b6b8a] text-sm">
                We sent a confirmation link to <strong className="text-star">{email}</strong>.
                Click it to activate your account.
              </p>
              <Link href="/auth/login" className="mt-6 inline-block text-aurora text-sm hover:underline">
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              {/* OAuth */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <button
                  id="register-google"
                  onClick={() => handleOAuth('google')}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] text-sm font-medium hover:border-nebula/40 hover:bg-[#13131f] transition-all"
                >
                  <Chrome className="w-4 h-4 text-aurora" />
                  Google
                </button>
                <button
                  id="register-github"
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
                  <span className="bg-[#0d0d14] px-3 text-xs text-[#6b6b8a]">or sign up with email</span>
                </div>
              </div>

              <form onSubmit={handleRegister} className="space-y-4" id="register-form">
                <div>
                  <label htmlFor="register-username" className="block text-xs font-medium text-[#6b6b8a] mb-1.5 uppercase tracking-wider">Username</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b6b8a]" />
                    <input
                      id="register-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                      placeholder="cosmicwriter"
                      required
                      minLength={3}
                      maxLength={30}
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] text-sm placeholder:text-[#6b6b8a] focus:outline-none focus:border-nebula/60 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="register-email" className="block text-xs font-medium text-[#6b6b8a] mb-1.5 uppercase tracking-wider">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b6b8a]" />
                    <input
                      id="register-email"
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
                  <label htmlFor="register-password" className="block text-xs font-medium text-[#6b6b8a] mb-1.5 uppercase tracking-wider">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b6b8a]" />
                    <input
                      id="register-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 characters"
                      required
                      minLength={8}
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
                  {/* Password strength indicator */}
                  <div className="flex gap-1 mt-2">
                    {[8, 12, 16].map((threshold, i) => (
                      <div
                        key={threshold}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          password.length >= threshold
                            ? i === 0 ? 'bg-red-500' : i === 1 ? 'bg-supernova' : 'bg-aurora'
                            : 'bg-[#1e1e30]'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-[#6b6b8a]">
                  By signing up, you agree to our{' '}
                  <Link href="/terms" className="text-aurora hover:underline">Terms of Service</Link>
                  {' '}and{' '}
                  <Link href="/privacy" className="text-aurora hover:underline">Privacy Policy</Link>.
                </p>

                <button
                  type="submit"
                  id="register-submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-nebula text-white font-medium text-sm hover:bg-nebula/80 transition-all shadow-star disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating account…' : 'Create account'}
                </button>
              </form>
            </>
          )}
        </div>

        <p className="text-center text-[#6b6b8a] text-sm mt-6">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-aurora hover:text-star transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
