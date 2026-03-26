import SectionCard from '../components/SectionCard'

export default function HelpPage() {
  const faqs = [
    ['Lam sao de mua ve?', 'Mo Passenger Module, chon loai ve, route va xac nhan purchase.'],
    ['Reset password o dau?', 'Vao Authentication & Security de tao reset link mo phong.'],
    ['2FA hoat dong the nao?', 'He thong sinh secret OTP 6 so va verify ngay trong giao dien.'],
    ['Realtime dung de lam gi?', 'Thong bao mua ve, validate ve, gate status va system alerts se cap nhat tuc thi.']
  ]

  return (
    <div className="space-y-6">
      <SectionCard title="Help / FAQ" subtitle="Huong dan nhanh cho cac chuc nang trong he thong." />
      <SectionCard title="Cau hoi thuong gap">
        <div className="space-y-3">
          {faqs.map(([question, answer]) => (
            <div key={question} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
              <p className="font-semibold text-slate-900 dark:text-white">{question}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{answer}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  )
}
