import { useEffect, useState } from 'react'
import Alert from '../components/Alert'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import Input from '../components/Input'
import SectionCard from '../components/SectionCard'
import { metroService } from '../services/metro.service'

const initialForm = {
  passengerName: '',
  passengerIdNumber: '',
  violationType: 'no-ticket',
  description: '',
  fineAmount: '250000',
  stationId: ''
}

export default function InspectorPortal() {
  const [data, setData] = useState({ inspections: [], violations: [], stats: {} })
  const [form, setForm] = useState(initialForm)
  const [quickCheckCode, setQuickCheckCode] = useState('TKT001')
  const [quickCheckResult, setQuickCheckResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      setData(await metroService.getInspectorOverview())
    } catch (err) {
      setError(err.response?.data?.message || 'Khong tai duoc inspector data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const submitViolation = async (event) => {
    event.preventDefault()
    setWorking(true)
    try {
      await metroService.createViolation({
        ...form,
        fineAmount: Number(form.fineAmount),
        photoUrl: 'simulated-camera-capture.jpg',
        signature: 'Inspector signed'
      })
      setSuccess('Da lap bien ban thanh cong')
      setForm(initialForm)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Khong tao duoc bien ban')
    } finally {
      setWorking(false)
    }
  }

  const handleQuickCheck = async (mode) => {
    setWorking(true)
    try {
      setQuickCheckResult(await metroService.quickCheck({ ticketCode: quickCheckCode, mode }))
    } catch (err) {
      setError(err.response?.data?.message || 'Quick check that bai')
    } finally {
      setWorking(false)
    }
  }

  const toggleViolationStatus = async (violation) => {
    setWorking(true)
    try {
      await metroService.updateViolationStatus(violation.id, violation.status === 'paid' ? 'unpaid' : 'paid')
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Khong cap nhat duoc trang thai')
    } finally {
      setWorking(false)
    }
  }

  return (
    <div className="space-y-6">
      <SectionCard title="Inspector Module" subtitle="Lap bien ban, quick check QR/NFC va theo doi lich su kiem tra." />
      {error ? <Alert type="error" message={error} onClose={() => setError('')} /> : null}
      {success ? <Alert type="success" message={success} onClose={() => setSuccess('')} /> : null}

      <div className="grid gap-4 md:grid-cols-3">
        <SectionCard title="So lan kiem tra">
          <p className="text-3xl font-semibold text-slate-900 dark:text-white">{data.stats?.totalInspections || 0}</p>
        </SectionCard>
        <SectionCard title="So bien ban">
          <p className="text-3xl font-semibold text-slate-900 dark:text-white">{data.stats?.totalViolations || 0}</p>
        </SectionCard>
        <SectionCard title="Ti le vi pham">
          <p className="text-3xl font-semibold text-slate-900 dark:text-white">{data.stats?.violationRate || 0}%</p>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.9fr]">
        <SectionCard title="Create Violation" subtitle="Nhap thong tin hanh khach, chup anh va ky ten gia lap">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={submitViolation}>
            <Input label="Ten hanh khach" value={form.passengerName} onChange={(e) => setForm((prev) => ({ ...prev, passengerName: e.target.value }))} />
            <Input label="CCCD/Passport" value={form.passengerIdNumber} onChange={(e) => setForm((prev) => ({ ...prev, passengerIdNumber: e.target.value.replace(/[^\dA-Za-z]/g, '') }))} />
            <Input label="Loai vi pham" value={form.violationType} onChange={(e) => setForm((prev) => ({ ...prev, violationType: e.target.value }))} />
            <Input label="Muc phat" value={form.fineAmount} onChange={(e) => setForm((prev) => ({ ...prev, fineAmount: e.target.value.replace(/[^\d]/g, '') }))} />
            <Input label="Ma ga" value={form.stationId} onChange={(e) => setForm((prev) => ({ ...prev, stationId: e.target.value }))} className="md:col-span-2" />
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Mo ta vi pham</label>
              <textarea
                rows="4"
                className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>
            <div className="md:col-span-2">
              <Button type="submit" loading={working}>Lap bien ban</Button>
            </div>
          </form>
        </SectionCard>

        <SectionCard title="Quick Check" subtitle="Mo phong quet QR va NFC">
          <Input label="Ticket code" value={quickCheckCode} onChange={(e) => setQuickCheckCode(e.target.value.toUpperCase())} />
          <div className="mt-4 flex gap-3">
            <Button onClick={() => handleQuickCheck('qr')} loading={working}>QR Scan</Button>
            <Button variant="secondary" onClick={() => handleQuickCheck('nfc')} loading={working}>NFC Check</Button>
          </div>
          {quickCheckResult ? (
            <div className="mt-4 rounded-2xl bg-slate-100 p-4 dark:bg-slate-950/60">
              <p className="font-semibold text-slate-900 dark:text-white">{quickCheckResult.isValid ? 'Ve hop le' : 'Khong tim thay ve'}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Mode: {quickCheckResult.mode}</p>
            </div>
          ) : null}
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Violation History" subtitle="Chi tiet bien ban va trang thai nop phat">
          {data.violations?.length ? (
            <div className="space-y-3">
              {data.violations.map((violation) => (
                <div key={violation.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{violation.passengerName}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {violation.violationType} • {violation.fineAmount?.toLocaleString('vi-VN')} VND
                      </p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => toggleViolationStatus(violation)} loading={working}>
                      {violation.status === 'paid' ? 'Danh dau chua nop' : 'Danh dau da nop'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Chua co bien ban" />
          )}
        </SectionCard>

        <SectionCard title="Inspection History" subtitle="Lich su kiem tra chi tiet">
          {loading ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">Dang tai...</p>
          ) : data.inspections?.length ? (
            <div className="space-y-3">
              {data.inspections.map((inspection) => (
                <div key={inspection.id} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/50">
                  <p className="font-medium text-slate-900 dark:text-white">{inspection.ticketCode}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{inspection.reason}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Chua co lich su kiem tra" description="Manual inspection moi se xuat hien tai day." />
          )}
        </SectionCard>
      </div>
    </div>
  )
}
