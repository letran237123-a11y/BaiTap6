import { useState } from 'react'
import Alert from '../components/Alert'
import Button from '../components/Button'
import SectionCard from '../components/SectionCard'
import { useAuth } from '../hooks/useAuth'

const languages = {
  vi: {
    title: 'Cai dat giao dien',
    subtitle: 'Dark mode, ngon ngu va tuong tac responsive.',
    save: 'Luu tuy chon'
  },
  en: {
    title: 'Preferences',
    subtitle: 'Dark mode, language and responsive preferences.',
    save: 'Save preferences'
  }
}

export default function SettingsPage() {
  const { theme, applyTheme, user } = useAuth()
  const [language, setLanguage] = useState(user?.language || 'vi')
  const [message, setMessage] = useState('')
  const content = languages[language] || languages.vi

  return (
    <div className="space-y-6">
      <SectionCard title="Settings Page" subtitle={content.subtitle} />
      {message ? <Alert type="success" message={message} onClose={() => setMessage('')} /> : null}
      <SectionCard title={content.title}>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Theme</label>
            <div className="flex flex-wrap gap-2">
              {['light', 'dark', 'system'].map((item) => (
                <Button key={item} variant={theme === item ? 'primary' : 'outline'} onClick={() => applyTheme(item)}>
                  {item}
                </Button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Language</label>
            <div className="flex flex-wrap gap-2">
              {['vi', 'en'].map((item) => (
                <Button key={item} variant={language === item ? 'primary' : 'outline'} onClick={() => setLanguage(item)}>
                  {item.toUpperCase()}
                </Button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4">
          <Button onClick={() => setMessage(content.save)}>{content.save}</Button>
        </div>
      </SectionCard>
    </div>
  )
}
