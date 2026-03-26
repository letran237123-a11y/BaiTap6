import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { metroService } from '../services/metro.service'
import SectionCard from '../components/SectionCard'
import Skeleton from '../components/Skeleton'
import EmptyState from '../components/EmptyState'
import Alert from '../components/Alert'
import { useRealtime } from '../hooks/useRealtime'

const roleTitles = {
  passenger: 'Bang dieu khien hanh khach',
  staff: 'Bang dieu khien nhan vien',
  inspector: 'Bang dieu khien kiem soat vien',
  admin: 'Bang dieu khien quan tri'
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = async () => {
    setLoading(true)
    setError('')
    try {
      const nextData = await metroService.getDashboard()
      setData(nextData)
    } catch (err) {
      setError(err.response?.data?.message || 'Khong tai duoc dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadDashboard()
  }, [])

  useRealtime(user, {
    'ticket.purchased': loadDashboard,
    'ticket.validated': loadDashboard,
    'violation.created': loadDashboard,
    'dashboard.updated': loadDashboard
  })

  const stats = data?.stats ? Object.entries(data.stats) : []

  return (
    <div className="space-y-6">
      <SectionCard
        title={roleTitles[user?.role] || 'Dashboard'}
        subtitle="Theo doi tong quan hoat dong, thong bao va quick stats theo role."
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-[24px] bg-emerald-500 text-2xl font-bold text-white shadow-lg">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="text-xl font-semibold text-slate-900 dark:text-white">{user?.name}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">{user?.email}</p>
          </div>
        </div>
      </SectionCard>

      {error ? <Alert type="error" message={error} onClose={() => setError('')} /> : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32" />)
          : stats.map(([label, value]) => (
              <SectionCard key={label} className="transition-transform duration-300 hover:-translate-y-1">
                <p className="text-sm uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">{label}</p>
                <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{value}</p>
              </SectionCard>
            ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <SectionCard title="Hoat dong gan day" subtitle="Ticket, incident va cac thay doi moi nhat">
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          ) : data?.recentActivities?.length ? (
            <div className="space-y-3">
              {data.recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950/40"
                >
                  <p className="font-medium text-slate-900 dark:text-white">{activity.title}</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {activity.type} • {new Date(activity.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Chua co hoat dong" description="Cac giao dich va su kien se xuat hien tai day." />
          )}
        </SectionCard>

        <SectionCard title="Thong bao" subtitle="Thong bao chua doc va can xu ly">
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
            </div>
          ) : data?.notifications?.length ? (
            <div className="space-y-3">
              {data.notifications.map((item) => (
                <div key={item.id} className="rounded-2xl bg-amber-50 p-4 text-amber-900 dark:bg-amber-950/50 dark:text-amber-100">
                  <p className="font-medium">{item.title}</p>
                  <p className="mt-1 text-sm opacity-80">{item.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Khong co thong bao moi" description="Ban dang o trang thai cap nhat." />
          )}
        </SectionCard>
      </div>
    </div>
  )
}
