'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils/cn'
import { Feather, Search, Bell, BookOpen, PenLine, Menu, X, Zap } from 'lucide-react'
import type { User } from '@supabase/supabase-js'

const navLinks = [
  { href: '/feed', label: 'Feed' },
  { href: '/search', label: 'Explore' },
]

export function Navbar() {
  const [user, setUser] = useState<User | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => listener.subscription.unsubscribe()
  }, [supabase.auth])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => setMobileOpen(false), [pathname])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <>
      <nav
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled
            ? 'glass border-b border-[#1e1e30] shadow-nebula'
            : 'bg-transparent'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-2 group"
            >
              <div className="relative">
                <div className="w-8 h-8 rounded-lg bg-nebula flex items-center justify-center shadow-star group-hover:shadow-nebula-lg transition-shadow duration-300">
                  <Feather className="w-4 h-4 text-white" />
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-aurora rounded-full animate-pulse-glow" />
              </div>
              <span className="font-display font-bold text-xl text-gradient-nebula">
                thePost
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                    pathname === link.href
                      ? 'text-star bg-nebula/10 border border-nebula/20'
                      : 'text-[#6b6b8a] hover:text-[#e8e8f0] hover:bg-[#1e1e30]/50'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-2">
              <Link
                href="/search"
                className="p-2 rounded-lg text-[#6b6b8a] hover:text-[#e8e8f0] hover:bg-[#1e1e30]/50 transition-all"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </Link>

              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    className="p-2 rounded-lg text-[#6b6b8a] hover:text-[#e8e8f0] hover:bg-[#1e1e30]/50 transition-all"
                    aria-label="Bookmarks"
                  >
                    <BookOpen className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/dashboard/new"
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-nebula text-white text-sm font-medium hover:bg-nebula/80 transition-all shadow-star hover:shadow-nebula-lg"
                  >
                    <PenLine className="w-4 h-4" />
                    Write
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="px-3 py-2 rounded-lg text-sm text-[#6b6b8a] hover:text-[#e8e8f0] hover:bg-[#1e1e30]/50 transition-all"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className="px-4 py-2 rounded-lg text-sm text-[#6b6b8a] hover:text-[#e8e8f0] hover:bg-[#1e1e30]/50 transition-all"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/auth/register"
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-nebula text-white text-sm font-medium hover:bg-nebula/80 transition-all shadow-star"
                  >
                    <Zap className="w-4 h-4" />
                    Get started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Toggle */}
            <button
              className="md:hidden p-2 rounded-lg text-[#6b6b8a] hover:text-[#e8e8f0] hover:bg-[#1e1e30]/50 transition-all"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden glass border-t border-[#1e1e30] animate-slide-up">
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'block px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
                    pathname === link.href
                      ? 'text-star bg-nebula/10 border border-nebula/20'
                      : 'text-[#6b6b8a] hover:text-[#e8e8f0] hover:bg-[#1e1e30]/50'
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-2 border-t border-[#1e1e30] space-y-2">
                {user ? (
                  <>
                    <Link href="/dashboard/new" className="block px-4 py-2.5 rounded-lg bg-nebula text-white text-sm font-medium text-center">
                      Write a Post
                    </Link>
                    <button onClick={handleSignOut} className="block w-full px-4 py-2.5 rounded-lg text-sm text-[#6b6b8a] text-left hover:bg-[#1e1e30]/50">
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/auth/login" className="block px-4 py-2.5 rounded-lg text-sm text-[#6b6b8a] hover:bg-[#1e1e30]/50">Sign in</Link>
                    <Link href="/auth/register" className="block px-4 py-2.5 rounded-lg bg-nebula text-white text-sm font-medium text-center">Get started</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  )
}
