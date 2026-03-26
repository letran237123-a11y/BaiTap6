import { useEffect, useState } from 'react'
import Alert from '../components/Alert'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import Input from '../components/Input'
import SectionCard from '../components/SectionCard'
import { authService } from '../services/auth.service'
import { metroService, reportService, userService } from '../services/metro.service'

const defaultUser = { name: '', email: '', role: 'passenger', phone: '' }

export default function AdminUsers() {
  const [overview, setOverview] = useState(null)
  const [usersData, setUsersData] = useState({ users: [] })
  const [reports, setReports] = useState({ reports: [] })
  const [settings, setSettings] = useState(null)
  const [newUser, setNewUser] = useState(defaultUser)
  const [reportForm, setReportForm] = useState({
    title: 'Revenue summary',
    type: 'daily',
    fromDate: '2026-03-01',
    toDate: '2026-03-26'
  })
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const [nextOverview, nextUsers, nextReports, nextSettings] = await Promise.all([
        metroService.getAdminOverview(),
        userService.getUsers(),
        reportService.getReports(),
        metroService.getSettings()
      ])
      setOverview(nextOverview)
      setUsersData(nextUsers)
      setReports(nextReports)
      setSettings(nextSettings.settings)
    } catch (err) {
      setError(err.response?.data?.message || 'Khong tai duoc admin data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const createManagedUser = async (event) => {
    event.preventDefault()
    setWorking(true)
    try {
      await userService.createUser(newUser)
      setNewUser(defaultUser)
      setSuccess('Da tao user moi')
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Khong tao duoc user')
    } finally {
      setWorking(false)
    }
  }

  const toggleUser = async (user) => {
    setWorking(true)
    try {
      await userService.updateUserStatus(user.id, !user.isActive)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Khong doi duoc trang thai user')
    } finally {
      setWorking(false)
    }
  }

  const resetPassword = async (user) => {
    setWorking(true)
    try {
      const response = await authService.adminResetPassword(user.id)
      setSuccess(`Reset password cho ${user.email}: ${response.temporaryPassword}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Khong reset duoc password')
    } finally {
      setWorking(false)
    }
  }

  const createReport = async (event) => {
    event.preventDefault()
    setWorking(true)
    try {
      await reportService.createReport(reportForm)
      setSuccess('Da tao report')
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Khong tao duoc report')
    } finally {
      setWorking(false)
    }
  }

  const saveAdminSettings = async () => {
    setWorking(true)
    try {
      await metroService.saveSettings(settings)
      setSuccess('Da luu system settings')
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Khong luu duoc settings')
    } finally {
      setWorking(false)
    }
  }

  return (
    <div className="space-y-6">
      <SectionCard title="Admin Features" subtitle="Quan ly user, station, route, pricing, reports, gate va system settings." />
      {error ? <Alert type="error" message={error} onClose={() => setError('')} /> : null}
      {success ? <Alert type="success" message={success} onClose={() => setSuccess('')} /> : null}

      <div className="grid gap-4 md:grid-cols-4">
        <SectionCard title="Users"><p className="text-3xl font-semibold text-slate-900 dark:text-white">{usersData.users?.length || 0}</p></SectionCard>
        <SectionCard title="Stations"><p className="text-3xl font-semibold text-slate-900 dark:text-white">{overview?.stations?.length || 0}</p></SectionCard>
        <SectionCard title="Routes"><p className="text-3xl font-semibold text-slate-900 dark:text-white">{overview?.routes?.length || 0}</p></SectionCard>
        <SectionCard title="Revenue"><p className="text-3xl font-semibold text-slate-900 dark:text-white">{overview?.analytics?.revenue || 0}</p></SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.9fr]">
        <SectionCard title="User Management" subtitle="Them, khoa/mo khoa, reset password">
          <form className="grid gap-3 md:grid-cols-2" onSubmit={createManagedUser}>
            <Input label="Ho ten" value={newUser.name} onChange={(e) => setNewUser((prev) => ({ ...prev, name: e.target.value }))} />
            <Input label="Email" value={newUser.email} onChange={(e) => setNewUser((prev) => ({ ...prev, email: e.target.value }))} />
            <Input label="So dien thoai" value={newUser.phone} onChange={(e) => setNewUser((prev) => ({ ...prev, phone: e.target.value.replace(/[^\d]/g, '') }))} />
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Role</label>
              <select
                className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                value={newUser.role}
                onChange={(e) => setNewUser((prev) => ({ ...prev, role: e.target.value }))}
              >
                <option value="passenger">passenger</option>
                <option value="staff">staff</option>
                <option value="inspector">inspector</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <Button type="submit" loading={working}>Them user</Button>
            </div>
          </form>

          <div className="mt-5 space-y-3">
            {usersData.users?.map((user) => (
              <div key={user.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{user.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{user.email} • {user.role}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => toggleUser(user)} loading={working}>
                      {user.isActive ? 'Khoa' : 'Mo khoa'}
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => resetPassword(user)} loading={working}>
                      Reset password
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Reports & Analytics" subtitle="Dashboard chart va export scaffold">
          <form className="space-y-3" onSubmit={createReport}>
            <Input label="Ten report" value={reportForm.title} onChange={(e) => setReportForm((prev) => ({ ...prev, title: e.target.value }))} />
            <Input label="Loai" value={reportForm.type} onChange={(e) => setReportForm((prev) => ({ ...prev, type: e.target.value }))} />
            <div className="grid gap-3 md:grid-cols-2">
              <Input label="Tu ngay" type="date" value={reportForm.fromDate} onChange={(e) => setReportForm((prev) => ({ ...prev, fromDate: e.target.value }))} />
              <Input label="Den ngay" type="date" value={reportForm.toDate} onChange={(e) => setReportForm((prev) => ({ ...prev, toDate: e.target.value }))} />
            </div>
            <Button type="submit" loading={working}>Tao report</Button>
          </form>

          <div className="mt-5 space-y-3">
            {reports.reports?.length ? (
              reports.reports.map((report) => (
                <div key={report.id} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/40">
                  <p className="font-semibold text-slate-900 dark:text-white">{report.title}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{report.type} • {report.status}</p>
                </div>
              ))
            ) : (
              <EmptyState title="Chua co report" />
            )}
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Operations" subtitle="Station, route, fare, gate management">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/40">
              <p className="font-semibold text-slate-900 dark:text-white">Stations</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{overview?.stations?.map((item) => item.name).join(', ')}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/40">
              <p className="font-semibold text-slate-900 dark:text-white">Routes</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{overview?.routes?.map((item) => item.name).join(', ')}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/40">
              <p className="font-semibold text-slate-900 dark:text-white">Ticket pricing</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{overview?.fares?.length || 0} gia ve da cau hinh</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/40">
              <p className="font-semibold text-slate-900 dark:text-white">Gates</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{overview?.gates?.length || 0} cong soat dang duoc theo doi</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="System Settings"
          subtitle="Email, notification va ten he thong"
          actions={<Button onClick={saveAdminSettings} loading={working}>Luu settings</Button>}
        >
          {settings ? (
            <div className="grid gap-3 md:grid-cols-2">
              <Input label="System name" value={settings.systemName} onChange={(e) => setSettings((prev) => ({ ...prev, systemName: e.target.value }))} />
              <Input label="Support email" value={settings.supportEmail} onChange={(e) => setSettings((prev) => ({ ...prev, supportEmail: e.target.value }))} />
              <Input label="SMTP host" value={settings.email.smtpHost} onChange={(e) => setSettings((prev) => ({ ...prev, email: { ...prev.email, smtpHost: e.target.value } }))} />
              <Input label="SMTP port" value={settings.email.smtpPort} onChange={(e) => setSettings((prev) => ({ ...prev, email: { ...prev.email, smtpPort: e.target.value.replace(/[^\d]/g, '') } }))} />
            </div>
          ) : null}
        </SectionCard>
      </div>
    </div>
  )
}
