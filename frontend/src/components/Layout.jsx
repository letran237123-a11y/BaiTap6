import { useMemo, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useRealtime } from '../hooks/useRealtime'

export default function Layout() {
  const { user, logout, theme, applyTheme } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { connected } = useRealtime(user)

  const menuItems = useMemo(
    () =>
      [
        { path: '/dashboard', label: 'Dashboard', roles: ['passenger', 'staff', 'inspector', 'admin'] },
        { path: '/auth/security', label: 'Security', roles: ['passenger', 'staff', 'inspector', 'admin'] },
        { path: '/passenger', label: 'Passenger', roles: ['passenger', 'admin'] },
        { path: '/staff', label: 'Staff', roles: ['staff', 'admin'] },
        { path: '/inspector', label: 'Inspector', roles: ['inspector', 'admin'] },
        { path: '/admin/users', label: 'Admin', roles: ['admin'] },
        { path: '/profile', label: 'Profile', roles: ['passenger', 'staff', 'inspector', 'admin'] },
        { path: '/settings', label: 'Settings', roles: ['passenger', 'staff', 'inspector', 'admin'] },
        { path: '/help', label: 'Help', roles: ['passenger', 'staff', 'inspector', 'admin'] }
      ].filter((item) => item.roles.includes(user?.role)),
    [user?.role]
  )

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.18),_transparent_35%),linear-gradient(180deg,_#f8fafc_0%,_#ecfeff_100%)] text-slate-900 transition-colors dark:bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.18),_transparent_35%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)] dark:text-slate-100">
      {sidebarOpen ? <div className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden" onClick={() => setSidebarOpen(false)} /> : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-white/50 bg-white/80 p-5 backdrop-blur transition-transform dark:border-slate-800 dark:bg-slate-950/80 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="rounded-[28px] bg-emerald-500 p-5 text-white shadow-xl shadow-emerald-500/20">
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-50/80">Metro</p>
            <h1 className="mt-2 text-2xl font-semibold">Smart Operations Hub</h1>
            <p className="mt-2 text-sm text-emerald-50/80">Realtime metro ticket management</p>
          </div>

          <nav className="mt-6 flex-1 space-y-2 overflow-y-auto">
            {menuItems.map((item) => {
              const active = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`block rounded-2xl px-4 py-3 text-sm font-medium transition-all ${
                    active
                      ? 'bg-slate-900 text-white shadow-lg dark:bg-emerald-500 dark:text-slate-950'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900'
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="rounded-[24px] border border-slate-200 bg-white/90 p-4 dark:border-slate-800 dark:bg-slate-900/80">
            <p className="font-semibold">{user?.name}</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
                {user?.role}
              </span>
              <span className={`text-xs font-semibold ${connected ? 'text-emerald-600' : 'text-amber-600'}`}>
                {connected ? 'socket on' : 'reconnecting'}
              </span>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-white/50 bg-white/70 backdrop-blur dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center justify-between gap-3 px-4 py-4 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-2xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900 lg:hidden"
              >
                Menu
              </button>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Metro ticket platform</p>
                <p className="font-semibold">Responsive workspace with live updates</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => applyTheme(theme === 'dark' ? 'light' : 'dark')}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                {theme === 'dark' ? 'Light mode' : 'Dark mode'}
              </button>
              <button
                onClick={handleLogout}
                className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-rose-500/20"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-8">
          <div className="mx-auto max-w-7xl animate-[fadeIn_0.35s_ease-out]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
