'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type NavUser = {
  email: string
  full_name: string | null
  role: 'subscriber' | 'admin'
} | null

export default function Navbar() {
  const pathname = usePathname()
  const router   = useRouter()

  const [user,        setUser]        = useState<NavUser>(null)
  const [menuOpen,    setMenuOpen]    = useState(false)
  const [scrolled,    setScrolled]    = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  // Hide navbar on dashboard/admin pages — they have their own sidebar
  const hiddenRoutes = ['/dashboard', '/admin']
  const isHidden = hiddenRoutes.some(r => pathname.startsWith(r))

  // Scroll detection for frosted effect
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Load user session
  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) return

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, role')
        .eq('id', authUser.id)
        .single()

      setUser({
        email:     authUser.email ?? '',
        full_name: profile?.full_name ?? null,
        role:      profile?.role ?? 'subscriber',
      })
    }
    load()
  }, [pathname])

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    setUser(null)
    setUserMenuOpen(false)
    router.push('/')
    router.refresh()
  }

  if (isHidden) return null

  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : user?.email?.[0]?.toUpperCase() ?? '?'

  const PUBLIC_LINKS = [
    { href: '/how-it-works', label: 'How it works' },
    { href: '/charities',    label: 'Charities'    },
    { href: '/draws',        label: 'Past draws'   },
    { href: '/pricing',      label: 'Pricing'      },
  ]

  return (
    <>
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-inner">

          {/* ── Logo ── */}
          <Link href="/" className="logo" onClick={() => setMenuOpen(false)}>
            <span className="logo-hex">⬡</span>
            <span className="logo-name">FAIRWAY</span>
          </Link>

          {/* ── Centre links (desktop) ── */}
          <div className="centre-links">
            {PUBLIC_LINKS.map(l => (
              <Link
                key={l.href}
                href={l.href}
                className={`nav-link ${pathname === l.href ? 'active' : ''}`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* ── Right side (desktop) ── */}
          <div className="right-side">
            {user ? (
              <div className="user-menu-wrap">
                <button
                  className="user-btn"
                  onClick={() => setUserMenuOpen(o => !o)}
                  aria-label="User menu"
                >
                  <div className="user-avatar">{initials}</div>
                  <span className="user-name">{user.full_name?.split(' ')[0] ?? user.email}</span>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ opacity: 0.4 }}>
                    <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>

                {userMenuOpen && (
                  <div className="user-dropdown">
                    <div className="dropdown-header">
                      <div className="dropdown-name">{user.full_name ?? '—'}</div>
                      <div className="dropdown-email">{user.email}</div>
                    </div>
                    <div className="dropdown-divider" />
                    <Link href="/dashboard"          className="dropdown-item" onClick={() => setUserMenuOpen(false)}>Dashboard</Link>
                    <Link href="/dashboard/scores"   className="dropdown-item" onClick={() => setUserMenuOpen(false)}>My scores</Link>
                    <Link href="/dashboard/charity"  className="dropdown-item" onClick={() => setUserMenuOpen(false)}>My charity</Link>
                    <Link href="/dashboard/settings" className="dropdown-item" onClick={() => setUserMenuOpen(false)}>Settings</Link>
                    {user.role === 'admin' && (
                      <>
                        <div className="dropdown-divider" />
                        <Link href="/admin" className="dropdown-item admin-item" onClick={() => setUserMenuOpen(false)}>Admin panel →</Link>
                      </>
                    )}
                    <div className="dropdown-divider" />
                    <button className="dropdown-item signout-item" onClick={handleSignOut}>Sign out</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/auth/login"  className="btn-ghost-sm">Sign in</Link>
                <Link href="/auth/signup" className="btn-primary-sm">Join now →</Link>
              </>
            )}

            {/* Mobile hamburger */}
            <button
              className={`hamburger ${menuOpen ? 'open' : ''}`}
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Toggle menu"
            >
              <span /><span /><span />
            </button>
          </div>
        </div>

        {/* ── Mobile menu ── */}
        {menuOpen && (
          <div className="mobile-menu">
            {PUBLIC_LINKS.map(l => (
              <Link
                key={l.href}
                href={l.href}
                className="mobile-link"
                onClick={() => setMenuOpen(false)}
              >
                {l.label}
              </Link>
            ))}
            <div className="mobile-divider" />
            {user ? (
              <>
                <Link href="/dashboard" className="mobile-link" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                {user.role === 'admin' && (
                  <Link href="/admin" className="mobile-link" onClick={() => setMenuOpen(false)}>Admin panel</Link>
                )}
                <button className="mobile-link mobile-signout" onClick={() => { handleSignOut(); setMenuOpen(false) }}>Sign out</button>
              </>
            ) : (
              <>
                <Link href="/auth/login"  className="mobile-link" onClick={() => setMenuOpen(false)}>Sign in</Link>
                <Link href="/auth/signup" className="mobile-cta"  onClick={() => setMenuOpen(false)}>Join now →</Link>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Click outside to close user dropdown */}
      {userMenuOpen && (
        <div className="overlay-dismiss" onClick={() => setUserMenuOpen(false)} />
      )}

      <style jsx>{`
        /* ── Nav shell ── */
        .nav {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 200;
          background: rgba(12, 12, 12, 0.7);
          border-bottom: 1px solid rgba(255,255,255,0.06);
          transition: background 0.3s, border-color 0.3s;
        }
        .nav.scrolled {
          background: rgba(12, 12, 12, 0.92);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom-color: rgba(255,255,255,0.09);
        }

        /* ── Inner — 3 columns: logo | centre | right ── */
        .nav-inner {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 40px;
          height: 80px;
          gap: 24px;
        }

        /* ── Logo (left) ── */
        .logo {
          display: flex;
          align-items: center;
          gap: 9px;
          text-decoration: none;
          justify-self: start;
        }
        .logo-hex  { font-size: 20px; color: #5cffa0; line-height: 1; }
        .logo-name { font-size: 12px; font-weight: 700; letter-spacing: .2em; color: #f0ede6; font-family: 'DM Sans', sans-serif; }

        /* ── Centre links ── */
        .centre-links {
          display: flex;
          align-items: center;
          justify-content: space-evenly;
          width: 100%;
          max-width: 800px;
          margin: 0 auto;
        }
        .nav-link {
          font-size: 16px;
          font-weight: 500;
          color: rgba(240,237,230,0.6);
          text-decoration: none;
          padding: 10px 20px;
          border-radius: 8px;
          transition: color 0.2s, background 0.2s;
          white-space: nowrap;
          font-family: 'DM Sans', sans-serif;
        }
        .nav-link:hover  { color: rgba(240,237,230,0.85); background: rgba(255,255,255,0.05); }
        .nav-link.active { color: #5cffa0; }

        /* ── Right side ── */
        .right-side {
          display: flex;
          align-items: center;
          gap: 10px;
          justify-self: end;
        }

        /* Auth buttons */
        .btn-ghost-sm {
          font-size: 13px; font-weight: 500;
          color: rgba(240,237,230,0.55);
          text-decoration: none;
          padding: 7px 16px;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.1);
          transition: color 0.2s, border-color 0.2s;
          font-family: 'DM Sans', sans-serif;
          white-space: nowrap;
        }
        .btn-ghost-sm:hover { color: #f0ede6; border-color: rgba(255,255,255,0.2); }

        .btn-primary-sm {
          font-size: 13px; font-weight: 700;
          color: #0c0c0c;
          background: #5cffa0;
          text-decoration: none;
          padding: 8px 18px;
          border-radius: 8px;
          transition: opacity 0.2s, transform 0.15s;
          font-family: 'DM Sans', sans-serif;
          white-space: nowrap;
        }
        .btn-primary-sm:hover { opacity: 0.88; transform: translateY(-1px); }

        /* User button */
        .user-menu-wrap { position: relative; }
        .user-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px;
          padding: 6px 12px 6px 6px;
          cursor: pointer;
          color: #f0ede6;
          font-family: 'DM Sans', sans-serif;
          transition: background 0.2s, border-color 0.2s;
        }
        .user-btn:hover { background: rgba(255,255,255,0.09); border-color: rgba(255,255,255,0.18); }
        .user-avatar {
          width: 28px; height: 28px;
          border-radius: 50%;
          background: rgba(92,255,160,0.15);
          color: #5cffa0;
          font-size: 11px; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .user-name {
          font-size: 13px; font-weight: 500;
          color: rgba(240,237,230,0.8);
          max-width: 100px;
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }

        /* User dropdown */
        .user-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          min-width: 220px;
          background: #161616;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 8px 32px rgba(0,0,0,0.5);
          animation: dropIn 0.15s ease;
        }
        @keyframes dropIn {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .dropdown-header { padding: 14px 16px 10px; }
        .dropdown-name   { font-size: 13px; font-weight: 600; color: #f0ede6; margin-bottom: 2px; }
        .dropdown-email  { font-size: 11px; color: rgba(240,237,230,0.4); }
        .dropdown-divider { height: 1px; background: rgba(255,255,255,0.07); margin: 2px 0; }
        .dropdown-item {
          display: flex;
          align-items: center;
          width: 100%;
          box-sizing: border-box;
          padding: 11px 16px;
          font-size: 13px; font-weight: 500;
          color: rgba(240,237,230,0.65);
          text-decoration: none;
          background: none; border: none;
          cursor: pointer; text-align: left;
          font-family: 'DM Sans', sans-serif;
          line-height: 1;
          transition: background 0.15s, color 0.15s;
        }
        .dropdown-item:hover { background: rgba(255,255,255,0.05); color: #f0ede6; }
        .admin-item   { color: #ff6b6b; }
        .admin-item:hover { background: rgba(255,107,107,0.07); color: #ff6b6b; }
        .signout-item { color: rgba(240,237,230,0.4); }
        .signout-item:hover { background: rgba(255,80,80,0.06); color: #ff8080; }

        /* Overlay dismiss */
        .overlay-dismiss {
          position: fixed; inset: 0; z-index: 199;
        }

        /* ── Hamburger (mobile) ── */
        .hamburger {
          display: none;
          flex-direction: column;
          justify-content: center;
          gap: 4.5px;
          width: 36px; height: 36px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 8px;
          cursor: pointer;
          padding: 0;
          align-items: center;
          transition: background 0.2s;
        }
        .hamburger:hover { background: rgba(255,255,255,0.1); }
        .hamburger span {
          display: block;
          width: 16px; height: 1.5px;
          background: rgba(240,237,230,0.7);
          border-radius: 1px;
          transition: all 0.25s ease;
          transform-origin: center;
        }
        .hamburger.open span:nth-child(1) { transform: translateY(6px) rotate(45deg); }
        .hamburger.open span:nth-child(2) { opacity: 0; transform: scaleX(0); }
        .hamburger.open span:nth-child(3) { transform: translateY(-6px) rotate(-45deg); }

        /* ── Mobile menu ── */
        .mobile-menu {
          display: flex;
          flex-direction: column;
          padding: 8px 16px 20px;
          border-top: 1px solid rgba(255,255,255,0.06);
          animation: slideDown 0.2s ease;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .mobile-link {
          font-size: 15px; font-weight: 500;
          color: rgba(240,237,230,0.65);
          text-decoration: none;
          padding: 13px 4px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          background: none; border-left: none; border-right: none; border-top: none;
          cursor: pointer; text-align: left;
          font-family: 'DM Sans', sans-serif;
          transition: color 0.15s;
        }
        .mobile-link:last-child { border-bottom: none; }
        .mobile-link:hover { color: #f0ede6; }
        .mobile-divider { height: 1px; background: rgba(255,255,255,0.07); margin: 6px 0; }
        .mobile-signout { color: rgba(240,237,230,0.35); width: 100%; }
        .mobile-cta {
          display: block;
          margin-top: 12px;
          background: #5cffa0;
          color: #0c0c0c;
          text-decoration: none;
          text-align: center;
          padding: 14px;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 700;
          font-family: 'DM Sans', sans-serif;
        }

        /* ── Responsive ── */
        @media (max-width: 900px) {
          .centre-links { display: none; }
          .btn-ghost-sm  { display: none; }
          .btn-primary-sm { display: none; }
          .hamburger { display: flex; }
          .nav-inner { grid-template-columns: 1fr auto; padding: 0 20px; }
        }

        @media (max-width: 480px) {
          .user-name { display: none; }
        }
      `}</style>
    </>
  )
}