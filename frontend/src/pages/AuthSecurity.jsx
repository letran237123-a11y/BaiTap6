import { useEffect, useState } from 'react'
import Alert from '../components/Alert'
import Button from '../components/Button'
import Input from '../components/Input'
import SectionCard from '../components/SectionCard'
import { useAuth } from '../hooks/useAuth'
import { authService } from '../services/auth.service'

export default function AuthSecurity() {
  const { user } = useAuth()
  const [forgotEmail, setForgotEmail] = useState(user?.email || '')
  const [changeForm, setChangeForm] = useState({ oldPassword: '', newPassword: '' })
  const [twoFactorSecret, setTwoFactorSecret] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [sessions, setSessions] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [working, setWorking] = useState(false)

  const loadSessions = async () => {
    try {
      const response = await authService.getSessions()
      setSessions(response.sessions || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Khong tai duoc session')
    }
  }

  useEffect(() => {
    void loadSessions()
  }, [])

  const handleForgotPassword = async (event) => {
    event.preventDefault()
    setWorking(true)
    try {
      const response = await authService.forgotPassword(forgotEmail)
      setMessage(`Reset link: ${response.resetLink || 'email preview created'}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Khong tao duoc reset link')
    } finally {
      setWorking(false)
    }
  }

  const handleChangePassword = async (event) => {
    event.preventDefault()
    setWorking(true)
    try {
      await authService.changePassword(changeForm)
      setMessage('Da doi mat khau')
      setChangeForm({ oldPassword: '', newPassword: '' })
    } catch (err) {
      setError(err.response?.data?.message || 'Khong doi duoc mat khau')
    } finally {
      setWorking(false)
    }
  }

  const handleSetup2FA = async () => {
    setWorking(true)
    try {
      const response = await authService.setupTwoFactor()
      setTwoFactorSecret(response.otpSecret)
      setMessage(`2FA secret: ${response.otpSecret}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Khong tao duoc 2FA')
    } finally {
      setWorking(false)
    }
  }

  const handleVerify2FA = async () => {
    setWorking(true)
    try {
      await authService.verifyTwoFactor(otpCode)
      setMessage('Da bat 2FA thanh cong')
    } catch (err) {
      setError(err.response?.data?.message || 'OTP khong hop le')
    } finally {
      setWorking(false)
    }
  }

  const handleRevokeSession = async (sessionId) => {
    setWorking(true)
    try {
      await authService.revokeSession(sessionId)
      await loadSessions()
      setMessage('Da revoke session')
    } catch (err) {
      setError(err.response?.data?.message || 'Khong revoke duoc session')
    } finally {
      setWorking(false)
    }
  }

  return (
    <div className="space-y-6">
      <SectionCard title="Authentication & Security" subtitle="Forgot password, change password, 2FA va session management." />
      {message ? <Alert type="success" message={message} onClose={() => setMessage('')} /> : null}
      {error ? <Alert type="error" message={error} onClose={() => setError('')} /> : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Forgot Password" subtitle="Sinh reset link gia lap">
          <form className="space-y-4" onSubmit={handleForgotPassword}>
            <Input label="Email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} />
            <Button type="submit" loading={working}>Gui reset link</Button>
          </form>
        </SectionCard>

        <SectionCard title="Change Password" subtitle="Doi password bang old/new password">
          <form className="space-y-4" onSubmit={handleChangePassword}>
            <Input label="Old password" type="password" value={changeForm.oldPassword} onChange={(e) => setChangeForm((prev) => ({ ...prev, oldPassword: e.target.value }))} />
            <Input label="New password" type="password" value={changeForm.newPassword} onChange={(e) => setChangeForm((prev) => ({ ...prev, newPassword: e.target.value }))} />
            <Button type="submit" loading={working}>Doi mat khau</Button>
          </form>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Two-Factor Authentication" subtitle="Mo phong Google Authenticator OTP">
          <div className="space-y-4">
            <Button onClick={handleSetup2FA} loading={working}>Tao secret 2FA</Button>
            {twoFactorSecret ? (
              <div className="rounded-2xl bg-slate-100 p-4 dark:bg-slate-950/60">
                <p className="font-semibold text-slate-900 dark:text-white">Secret: {twoFactorSecret}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Nhap ma OTP nay de verify.</p>
              </div>
            ) : null}
            <Input label="OTP code" value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/[^\d]/g, '').slice(0, 6))} />
            <Button variant="secondary" onClick={handleVerify2FA} loading={working}>Xac thuc OTP</Button>
          </div>
        </SectionCard>

        <SectionCard title="Active Sessions" subtitle="Theo doi session hien tai va logout tu xa">
          {sessions.length ? (
            <div className="space-y-3">
              {sessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">{session.userAgent}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{session.ipAddress} • {session.isActive ? 'active' : 'revoked'}</p>
                  </div>
                  {session.isActive ? (
                    <Button size="sm" variant="outline" onClick={() => handleRevokeSession(session.id)} loading={working}>
                      Logout tu xa
                    </Button>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">Chua co session nao.</p>
          )}
        </SectionCard>
      </div>
    </div>
  )
}
