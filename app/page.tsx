import { Starfield } from '@/components/space/Starfield'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import Link from 'next/link'
import { ArrowRight, Feather, Zap, BookOpen, Users } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Starfield />
      <Navbar />

      {/* Hero Section */}
      <main className="relative z-10 pt-32 pb-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-nebula/30 mb-8 animate-fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-aurora animate-pulse-glow" />
            <span className="text-sm text-[#6b6b8a]">For writers across the cosmos</span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold leading-tight mb-6 animate-slide-up">
            Your words,{' '}
            <span className="text-gradient-nebula">launched</span>
            {' '}into the universe
          </h1>

          <p className="text-lg sm:text-xl text-[#6b6b8a] max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up">
            thePost is a premium blogging platform built for serious writers.
            Craft stunning stories, connect with readers, and let your ideas travel at the speed of light.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in">
            <Link
              href="/auth/register"
              id="cta-start-writing"
              className="group flex items-center gap-2 px-8 py-3.5 rounded-xl bg-nebula text-white font-medium text-base hover:bg-nebula/80 transition-all shadow-star hover:shadow-nebula-lg"
            >
              Start Writing
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/feed"
              id="cta-explore-feed"
              className="flex items-center gap-2 px-8 py-3.5 rounded-xl glass border border-[#1e1e30] text-[#e8e8f0] font-medium text-base hover:border-nebula/40 hover:shadow-nebula transition-all"
            >
              <BookOpen className="w-4 h-4" />
              Explore Feed
            </Link>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="max-w-5xl mx-auto mt-24 grid grid-cols-1 sm:grid-cols-3 gap-6 px-4">
          {[
            {
              icon: <Feather className="w-5 h-5 text-star" />,
              title: 'Powerful Editor',
              desc: 'Rich text editor with slash commands, image uploads, code syntax highlighting, and more.',
              color: 'nebula',
            },
            {
              icon: <Zap className="w-5 h-5 text-aurora" />,
              title: 'Instant Publishing',
              desc: 'Publish to the world in seconds with auto-generated SEO, Open Graph images, and ISR.',
              color: 'aurora',
            },
            {
              icon: <Users className="w-5 h-5 text-supernova" />,
              title: 'Engaged Community',
              desc: 'Reactions, threaded comments, follows, bookmarks — all the tools to grow your audience.',
              color: 'supernova',
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="glass rounded-2xl p-6 card-nebula border border-[#1e1e30]"
            >
              <div className="w-10 h-10 rounded-xl bg-[#1e1e30] flex items-center justify-center mb-4">
                {feature.icon}
              </div>
              <h3 className="font-display font-semibold text-[#e8e8f0] mb-2">{feature.title}</h3>
              <p className="text-[#6b6b8a] text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* Stats Row */}
        <div className="max-w-3xl mx-auto mt-20 grid grid-cols-3 gap-6 text-center">
          {[
            { value: '10K+', label: 'Writers' },
            { value: '50K+', label: 'Articles' },
            { value: '2M+', label: 'Readers' },
          ].map((stat) => (
            <div key={stat.label} className="glass rounded-xl p-6 border border-[#1e1e30]">
              <div className="font-display text-3xl font-bold text-gradient-nebula mb-1">{stat.value}</div>
              <div className="text-[#6b6b8a] text-sm">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Newsletter CTA */}
        <div className="max-w-2xl mx-auto mt-24 text-center glass rounded-2xl p-10 border aurora-border">
          <h2 className="font-display text-2xl font-bold text-[#e8e8f0] mb-3">
            Stay in orbit 🛸
          </h2>
          <p className="text-[#6b6b8a] text-sm mb-6">
            Get the best articles delivered straight to your inbox.
          </p>
          <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" id="newsletter-form">
            <input
              type="email"
              placeholder="your@email.com"
              id="newsletter-email"
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#0d0d14] border border-[#1e1e30] text-[#e8e8f0] text-sm placeholder:text-[#6b6b8a] focus:outline-none focus:border-nebula/60 transition-colors"
            />
            <button
              type="submit"
              id="newsletter-submit"
              className="px-6 py-2.5 rounded-xl bg-nebula text-white text-sm font-medium hover:bg-nebula/80 transition-all"
            >
              Subscribe
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}
