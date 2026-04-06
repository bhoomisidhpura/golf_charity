'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { href: '/admin',            label: 'Overview',    icon: '◉' },
  { href: '/admin/users',      label: 'Users',       icon: '◎' },
  { href: '/admin/draws',      label: 'Draws',       icon: '◈' },
  { href: '/admin/charities',  label: 'Charities',   icon: '♡' },
  { href: '/admin/winners',    label: 'Winners',     icon: '◇' },
  { href: '/admin/reports',    label: 'Reports',     icon: '▦' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router   = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sidebar-top">
          <Link href="/" className="logo">
            <span className="logo-mark">⬡</span>
            <span className="logo-text">FAIRWAY</span>
          </Link>
          <div className="admin-badge">Admin</div>
        </div>

        <nav className="nav">
          {NAV.map(item => {
            const active = pathname === item.href ||
              (item.href !== '/admin' && pathname.startsWith(item.href))
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${active ? 'active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
                {active && <span className="nav-pip" />}
              </Link>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <Link href="/dashboard" className="dash-link">← Subscriber view</Link>
          <button onClick={handleSignOut} className="signout-btn">↩ Sign out</button>
        </div>
      </aside>

      <main className="main">{children}</main>

      <style jsx>{`
        .shell {
          display: flex; min-height: 100vh;
          background: #0a0a0a; font-family: 'DM Sans', sans-serif;
        }
        .sidebar {
          width: 220px; flex-shrink: 0;
          background: #0f0f0f;
          border-right: 1px solid rgba(255,255,255,0.05);
          display: flex; flex-direction: column;
          padding: 24px 0; position: sticky; top: 0; height: 100vh;
        }
        .sidebar-top { padding: 0 20px; margin-bottom: 28px; }
        .logo { display: flex; align-items: center; gap: 8px; text-decoration: none; margin-bottom: 10px; }
        .logo-mark { font-size: 17px; color: #ff6b6b; }
        .logo-text  { font-size: 11px; font-weight: 700; letter-spacing: .18em; color: #f0ede6; }
        .admin-badge {
          display: inline-block; font-size: 9px; font-weight: 700;
          letter-spacing: .12em; text-transform: uppercase;
          background: rgba(255,107,107,.1); color: #ff6b6b;
          border: 1px solid rgba(255,107,107,.2);
          padding: 3px 8px; border-radius: 4px;
        }
        .nav { display: flex; flex-direction: column; gap: 6px; flex: 1; padding: 0 12px; }
        .nav-item {
          position: relative; display: flex; align-items: center; gap: 12px;
          padding: 13px 14px; border-radius: 9px; text-decoration: none;
          color: rgba(240,237,230,.45); font-size: 14px; font-weight: 600;
          transition: background .15s, color .15s;
          border: 1px solid transparent;
        }
        .nav-item:hover  { background: rgba(255,255,255,.05); color: rgba(240,237,230,.85); border-color: rgba(255,255,255,.06); }
        .nav-item.active { background: rgba(255,107,107,.1); color: #ff6b6b; border-color: rgba(255,107,107,.2); }
        .nav-icon { font-size: 15px; width: 20px; text-align: center; flex-shrink: 0; }
        .nav-pip  { width: 5px; height: 5px; border-radius: 50%; background: #ff6b6b; margin-left: auto; flex-shrink: 0; }

        .sidebar-footer {
          padding: 14px 10px 0;
          border-top: 1px solid rgba(255,255,255,.05);
          margin-top: 12px;
          display: flex; flex-direction: column; gap: 2px;
        }
        .dash-link {
          display: block; padding: 9px 12px; font-size: 12px;
          color: rgba(240,237,230,.3); text-decoration: none; border-radius: 7px;
          transition: color .15s;
        }
        .dash-link:hover { color: rgba(240,237,230,.6); }
        .signout-btn {
          display: flex; align-items: center; gap: 8px; width: 100%;
          padding: 9px 12px; background: none; border: none; border-radius: 7px;
          color: rgba(240,237,230,.3); font-size: 13px;
          font-family: 'DM Sans', sans-serif; cursor: pointer;
          transition: background .15s, color .15s; text-align: left;
        }
        .signout-btn:hover { background: rgba(255,80,80,.06); color: #ff8080; }

        .main { flex: 1; overflow-y: auto; padding: 40px 48px; max-width: 1200px; }
        @media(max-width:768px) { .sidebar { display:none; } .main { padding: 24px 20px; } }
      `}</style>
    </div>
  )
}