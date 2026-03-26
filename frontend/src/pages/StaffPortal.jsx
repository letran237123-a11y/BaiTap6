import { useEffect, useState } from 'react'
import Alert from '../components/Alert'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import Input from '../components/Input'
import SectionCard from '../components/SectionCard'
import { metroService } from '../services/metro.service'

export default function StaffPortal() {
  const [data, setData] = useState({ validations: [], incidents: [], gates: [] })
  const [form, setForm] = useState({ ticketCode: '', stationCode: '', type: 'technical', title: '', description: '', stationId: '', severity: 'medium' })
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      setData(await metroService.getStaffOverview())
    } catch (err) {
      setError(err.response?.data?.message || 'Khong tai duoc staff data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const handleValidate = async (event) => {
    event.preventDefault()
    setWorking(true)
    setError('')
    setSuccess('')
    try {
      const result = await metroService.validateTicket(form.ticketCode, form.stationCode)
      setSuccess(`Validate thanh cong: ${result.status}`)
      setForm((prev) => ({ ...prev, ticketCode: '' }))
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Validate that bai')
    } finally {
      setWorking(false)
    }
  }

  const handleIncident = async (event) => {
    event.preventDefault()
    setWorking(true)
    setError('')
    setSuccess('')
    try {
      await metroService.reportIncident({
        type: form.type,
        title: form.title,
        description: form.description,
        stationId: form.stationId,
        severity: form.severity
      })
      setSuccess('Da gui bao cao su co')
      setForm((prev) => ({ ...prev, title: '', description: '' }))
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Khong gui duoc su co')
    } finally {
      setWorking(false)
    }
  }

  const toggleGate = async (gate) => {
    setWorking(true)
    try {
      await metroService.updateGateStatus(gate.id, {
        status: gate.status === 'open' ? 'closed' : 'open',
        mode: gate.mode
      })
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Khong cap nhat cong')
    } finally {
      setWorking(false)
    }
  }

  return (
    <div className="space-y-6">
      <SectionCard title="Staff Module" subtitle="Validate ve, bao cao su co va dieu khien gate theo realtime." />
      {error ? <Alert type="error" message={error} onClose={() => setError('')} /> : null}
      {success ? <Alert type="success" message={success} onClose={() => setSuccess('')} /> : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Ticket Validation" subtitle="Nhap ma ve va ma ga">
          <form className="space-y-4" onSubmit={handleValidate}>
            <Input label="Ticket code" value={form.ticketCode} onChange={(e) => setForm((prev) => ({ ...prev, ticketCode: e.target.value.toUpperCase() }))} />
            <Input label="Station code" value={form.stationCode} onChange={(e) => setForm((prev) => ({ ...prev, stationCode: e.target.value.toUpperCase() }))} />
            <Button type="submit" loading={working}>Validate</Button>
          </form>
        </SectionCard>

        <SectionCard title="Report Incident" subtitle="Gui su co cho admin va ca he thong">
          <form className="space-y-4" onSubmit={handleIncident}>
            <Input label="Tieu de" value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} />
            <Input label="Loai su co" value={form.type} onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))} />
            <Input label="Ma ga" value={form.stationId} onChange={(e) => setForm((prev) => ({ ...prev, stationId: e.target.value }))} />
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Mo ta chi tiet</label>
              <textarea
                rows="4"
                className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>
            <Button type="submit" loading={working}>Gui bao cao</Button>
          </form>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Validation History" subtitle="Danh sach tat ca lan validate">
          {data.validations?.length ? (
            <div className="space-y-3">
              {data.validations.map((validation) => (
                <div key={validation.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                  <p className="font-medium text-slate-900 dark:text-white">{validation.ticketCode}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {validation.stationCode} • {validation.result} • {new Date(validation.checkedAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Chua co validation" description="Cac lan quet ve hop le se hien tai day." />
          )}
        </SectionCard>

        <SectionCard title="Gate Status" subtitle="Trang thai cong va nut bat tat">
          {data.gates?.length ? (
            <div className="space-y-3">
              {data.gates.map((gate) => (
                <div key={gate.id} className="flex items-center justify-between rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/50">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">{gate.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{gate.status} • {gate.mode}</p>
                  </div>
                  <Button variant={gate.status === 'open' ? 'secondary' : 'primary'} onClick={() => toggleGate(gate)} loading={working}>
                    {gate.status === 'open' ? 'Dong cong' : 'Mo cong'}
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Chua co cong nao" />
          )}
        </SectionCard>
      </div>

      <SectionCard title="Incidents" subtitle="Thong bao su co da gui">
        {data.incidents?.length ? (
          <div className="space-y-3">
            {data.incidents.map((incident) => (
              <div key={incident.id} className="rounded-2xl bg-amber-50 p-4 text-amber-900 dark:bg-amber-950/50 dark:text-amber-100">
                <p className="font-semibold">{incident.title}</p>
                <p className="mt-1 text-sm opacity-80">{incident.description}</p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="Chua co su co" description="Bao cao moi se dong bo ve day." />
        )}
      </SectionCard>
    </div>
  )
}
