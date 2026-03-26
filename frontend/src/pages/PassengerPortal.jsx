import { useEffect, useMemo, useState } from 'react'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import Input from '../components/Input'
import SectionCard from '../components/SectionCard'
import Skeleton from '../components/Skeleton'
import Alert from '../components/Alert'
import { metroService } from '../services/metro.service'

export default function PassengerPortal() {
  const [catalog, setCatalog] = useState(null)
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [purchaseLoading, setPurchaseLoading] = useState(false)
  const [topUpLoading, setTopUpLoading] = useState(false)
  const [ticketForm, setTicketForm] = useState({
    type: 'one-way',
    routeId: '',
    originStationId: '',
    destinationStationId: '',
    quantity: 1
  })
  const [topUpAmount, setTopUpAmount] = useState('50000')

  const load = async () => {
    setLoading(true)
    try {
      const [nextCatalog, nextOverview] = await Promise.all([
        metroService.getCatalog(),
        metroService.getPassengerOverview()
      ])
      setCatalog(nextCatalog)
      setOverview(nextOverview)
      if (!ticketForm.routeId && nextCatalog.routes.length) {
        const route = nextCatalog.routes[0]
        setTicketForm((prev) => ({
          ...prev,
          routeId: route.id,
          originStationId: route.stations[0],
          destinationStationId: route.stations[1] || route.stations[0]
        }))
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Khong tai duoc du lieu hanh khach')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const fares = catalog?.fares || []
  const selectedFare = fares.find((item) => item.routeId === ticketForm.routeId && item.type === ticketForm.type)
  const totalPrice = useMemo(() => {
    if (!selectedFare) return 0
    const discounted = selectedFare.price - Math.round(selectedFare.price * ((selectedFare.promotionPercent || 0) / 100))
    return discounted * Number(ticketForm.quantity || 1)
  }, [selectedFare, ticketForm.quantity])

  const handlePurchase = async (event) => {
    event.preventDefault()
    setPurchaseLoading(true)
    setError('')
    try {
      await metroService.purchaseTicket({
        ...ticketForm,
        quantity: Number(ticketForm.quantity),
        paymentMethod: 'wallet'
      })
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Mua ve that bai')
    } finally {
      setPurchaseLoading(false)
    }
  }

  const handleTopUp = async (event) => {
    event.preventDefault()
    setTopUpLoading(true)
    setError('')
    try {
      await metroService.topUpBalance({
        amount: Number(topUpAmount),
        paymentMethod: 'banking'
      })
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Nap tien that bai')
    } finally {
      setTopUpLoading(false)
    }
  }

  const stationsByRoute = catalog?.routes.find((route) => route.id === ticketForm.routeId)?.stations || []

  return (
    <div className="space-y-6">
      <SectionCard title="Passenger Module" subtitle="Mua ve, nap tien, xem so du va lich su giao dich." />
      {error ? <Alert type="error" message={error} onClose={() => setError('')} /> : null}

      <div className="grid gap-4 md:grid-cols-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className="h-28" />)
        ) : (
          <>
            <SectionCard title="So du">
              <p className="text-3xl font-semibold text-slate-900 dark:text-white">
                {(overview?.balance || 0).toLocaleString('vi-VN')} VND
              </p>
            </SectionCard>
            <SectionCard title="Ve dang so huu">
              <p className="text-3xl font-semibold text-slate-900 dark:text-white">{overview?.tickets?.length || 0}</p>
            </SectionCard>
            <SectionCard title="Giao dich">
              <p className="text-3xl font-semibold text-slate-900 dark:text-white">{overview?.transactions?.length || 0}</p>
            </SectionCard>
          </>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <SectionCard title="Purchase Ticket" subtitle="Chon loai ve, route va thanh toan mo phong">
          <form className="grid gap-4" onSubmit={handlePurchase}>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Loai ve</label>
                <select
                  className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  value={ticketForm.type}
                  onChange={(event) => setTicketForm((prev) => ({ ...prev, type: event.target.value }))}
                >
                  <option value="one-way">One-way</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Tuyen</label>
                <select
                  className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  value={ticketForm.routeId}
                  onChange={(event) => {
                    const route = catalog.routes.find((item) => item.id === event.target.value)
                    setTicketForm((prev) => ({
                      ...prev,
                      routeId: route.id,
                      originStationId: route.stations[0],
                      destinationStationId: route.stations[1] || route.stations[0]
                    }))
                  }}
                >
                  {catalog?.routes?.map((route) => (
                    <option key={route.id} value={route.id}>
                      {route.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Ga di</label>
                <select
                  className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  value={ticketForm.originStationId}
                  onChange={(event) => setTicketForm((prev) => ({ ...prev, originStationId: event.target.value }))}
                >
                  {stationsByRoute.map((stationId) => {
                    const station = catalog.stations.find((item) => item.id === stationId)
                    return (
                      <option key={stationId} value={stationId}>
                        {station?.name || stationId}
                      </option>
                    )
                  })}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Ga den</label>
                <select
                  className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  value={ticketForm.destinationStationId}
                  onChange={(event) => setTicketForm((prev) => ({ ...prev, destinationStationId: event.target.value }))}
                >
                  {stationsByRoute.map((stationId) => {
                    const station = catalog.stations.find((item) => item.id === stationId)
                    return (
                      <option key={stationId} value={stationId}>
                        {station?.name || stationId}
                      </option>
                    )
                  })}
                </select>
              </div>
            </div>
            <Input
              label="So luong"
              type="number"
              min="1"
              max="10"
              value={ticketForm.quantity}
              onChange={(event) => setTicketForm((prev) => ({ ...prev, quantity: event.target.value.replace(/[^\d]/g, '') || '1' }))}
            />
            <div className="rounded-2xl bg-slate-100 p-4 dark:bg-slate-950/70">
              <p className="text-sm text-slate-500 dark:text-slate-400">Gia tam tinh</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                {totalPrice.toLocaleString('vi-VN')} VND
              </p>
            </div>
            <Button type="submit" loading={purchaseLoading} className="w-full md:w-auto">
              Xac nhan mua ve
            </Button>
          </form>
        </SectionCard>

        <SectionCard title="Top Up Wallet" subtitle="Nap tien tai khoan va luu progress">
          <form className="space-y-4" onSubmit={handleTopUp}>
            <Input
              label="So tien nap"
              inputMode="numeric"
              value={topUpAmount}
              onChange={(event) => setTopUpAmount(event.target.value.replace(/[^\d]/g, ''))}
              placeholder="50000"
            />
            <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${Math.min(100, Math.max(10, Number(topUpAmount || 0) / 50000 * 20))}%` }}
              />
            </div>
            <Button type="submit" loading={topUpLoading}>
              Nap tien
            </Button>
          </form>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="My Tickets" subtitle="Danh sach ve, QR va trang thai">
          {overview?.tickets?.length ? (
            <div className="space-y-3">
              {overview.tickets.map((ticket) => (
                <div key={ticket.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{ticket.code}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {ticket.type} • QR: {ticket.qrCode}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
                      {ticket.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Chua co ve nao" description="Hay mua ve dau tien de hien thi QR code tai day." />
          )}
        </SectionCard>

        <SectionCard title="Transaction History" subtitle="Loc giao dich va lich su thay doi so du">
          {overview?.transactions?.length ? (
            <div className="space-y-3">
              {overview.transactions.map((transaction) => (
                <div key={transaction.id} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/40">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{transaction.description}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {transaction.type} • {new Date(transaction.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <span className={`font-semibold ${transaction.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {transaction.amount.toLocaleString('vi-VN')} VND
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Chua co giao dich" description="Top up va purchase ticket se hien tai day." />
          )}
        </SectionCard>
      </div>
    </div>
  )
}
