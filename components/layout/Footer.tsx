import Link from 'next/link'
import { Feather, Github, Twitter, Rss } from 'lucide-react'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-[#1e1e30] mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-nebula flex items-center justify-center">
                <Feather className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-display font-bold text-lg text-gradient-nebula">thePost</span>
            </Link>
            <p className="text-[#6b6b8a] text-sm leading-relaxed max-w-xs">
              A premium blogging platform for writers who are out of this world.
              Built for the cosmos.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <a href="#" className="p-2 rounded-lg text-[#6b6b8a] hover:text-aurora hover:bg-[#1e1e30]/50 transition-all" aria-label="Twitter">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg text-[#6b6b8a] hover:text-star hover:bg-[#1e1e30]/50 transition-all" aria-label="GitHub">
                <Github className="w-4 h-4" />
              </a>
              <a href="/rss" className="p-2 rounded-lg text-[#6b6b8a] hover:text-supernova hover:bg-[#1e1e30]/50 transition-all" aria-label="RSS">
                <Rss className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-display font-semibold text-sm text-[#e8e8f0] mb-3 uppercase tracking-wider">Platform</h3>
            <ul className="space-y-2">
              {['Feed', 'Explore', 'Tags', 'Writers'].map((item) => (
                <li key={item}>
                  <Link href={`/${item.toLowerCase()}`} className="text-[#6b6b8a] text-sm hover:text-aurora transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display font-semibold text-sm text-[#e8e8f0] mb-3 uppercase tracking-wider">Company</h3>
            <ul className="space-y-2">
              {['About', 'Privacy', 'Terms', 'Contact'].map((item) => (
                <li key={item}>
                  <Link href={`/${item.toLowerCase()}`} className="text-[#6b6b8a] text-sm hover:text-aurora transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-[#1e1e30] mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[#6b6b8a] text-xs">
            © {year} thePost. Built for the cosmos. Designed for writers.
          </p>
          <div className="flex items-center gap-1 text-[#6b6b8a] text-xs">
            <span>Made with</span>
            <span className="text-nebula">✦</span>
            <span>by the thePost team</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
