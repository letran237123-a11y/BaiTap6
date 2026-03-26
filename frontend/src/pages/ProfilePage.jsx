import { useEffect, useState } from 'react'
import Alert from '../components/Alert'
import Button from '../components/Button'
import Input from '../components/Input'
import SectionCard from '../components/SectionCard'
import { useAuth } from '../hooks/useAuth'
import { userService } from '../services/metro.service'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [working, setWorking] = useState(false)

  useEffect(() => {
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || ''
    })
  }, [user])

  const handleSave = async (event) => {
    event.preventDefault()
    setWorking(true)
    try {
      await userService.updateMe(form)
      await refreshUser()
      setMessage('Da cap nhat profile')
    } catch (err) {
      setError(err.response?.data?.message || 'Khong luu duoc profile')
    } finally {
      setWorking(false)
    }
  }

  return (
    <div className="space-y-6">
      <SectionCard title="Profile Page" subtitle="Cap nhat thong tin ca nhan va xem role hien tai." />
      {message ? <Alert type="success" message={message} onClose={() => setMessage('')} /> : null}
      {error ? <Alert type="error" message={error} onClose={() => setError('')} /> : null}
      <SectionCard title="Thong tin tai khoan">
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSave}>
          <Input label="Ho ten" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} />
          <Input label="Email" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} />
          <Input label="So dien thoai" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value.replace(/[^\d]/g, '') }))} />
          <Input label="Role" value={user?.role || ''} disabled />
          <div className="md:col-span-2">
            <Button type="submit" loading={working}>Luu profile</Button>
          </div>
        </form>
      </SectionCard>
    </div>
  )
}
