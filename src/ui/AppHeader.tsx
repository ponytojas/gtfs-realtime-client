import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useRealtimeStore } from '@/realtime/store'
import { useState, useEffect } from 'react'
import { MoonStar, Sun, Link2, Link2Off, SlidersHorizontal, ShieldCheck, Activity, Wifi, WifiOff } from 'lucide-react'

export function AppHeader({ onOpenFilters }: { onOpenFilters: () => void }) {
  const { isConnected, connect, disconnect, connection, cfg, setCfg, reauth } = useRealtimeStore()
  const [theme, setTheme] = useState<string>(cfg.theme)

  useEffect(() => {
    const root = document.documentElement
    const preferDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const dark = theme === 'dark' || (theme === 'system' && preferDark)
    root.classList.toggle('dark', dark)
    setCfg({ theme: theme as any })
  }, [theme, setCfg])

  return (
    <div className="pointer-events-auto fixed top-0 left-0 right-0 z-50 p-4">
      <div className="relative mx-auto max-w-7xl">
        {/* Background blur layer */}
        <div className="absolute inset-0 rounded-3xl bg-white/[0.02] backdrop-blur-2xl border border-white/[0.05] shadow-2xl shadow-black/20 dark:bg-black/[0.02] dark:border-white/[0.08] dark:shadow-white/5" />

        {/* Animated background glow */}
        <div className={`absolute inset-0 rounded-3xl transition-all duration-700 ${isConnected
            ? 'bg-gradient-to-r from-emerald-500/5 via-blue-500/5 to-purple-500/5 shadow-lg shadow-emerald-500/10'
            : 'bg-gradient-to-r from-red-500/5 via-orange-500/5 to-yellow-500/5 shadow-lg shadow-red-500/10'
          }`} />

        {/* Content container */}
        <div className="relative px-8 py-6">
          <div className="flex items-center justify-between">
            {/* Left side - Logo and title */}
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-4">
                {/* Connection status indicator */}
                <div className="relative flex items-center justify-center">
                  <div className={`h-4 w-4 rounded-full transition-all duration-500 ${isConnected ? 'bg-emerald-500 shadow-lg shadow-emerald-500/50' : 'bg-red-500 shadow-lg shadow-red-500/50'
                    }`} />
                  <div className={`absolute inset-0 h-4 w-4 rounded-full animate-ping ${isConnected ? 'bg-emerald-400' : 'bg-red-400'
                    } opacity-20`} />
                  {/* Status icon overlay */}
                  <div className={`absolute inset-0 flex items-center justify-center text-white ${isConnected ? 'text-emerald-100' : 'text-red-100'
                    }`}>
                    {isConnected ? <Wifi className="h-2 w-2" /> : <WifiOff className="h-2 w-2" />}
                  </div>
                </div>

                {/* Title with animated gradient */}
                <div className="flex flex-col">
                  <h1 className="text-xl font-bold bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 dark:from-white dark:via-slate-200 dark:to-white bg-clip-text text-transparent">
                    Realtime Transit
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    Vehicle Tracking System
                  </p>
                </div>
              </div>
            </div>

            {/* Right side - Controls */}
            <div className="flex items-center gap-3">
              {/* Connection status badge */}
              <div className={`hidden sm:flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 ${isConnected
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20'
                  : 'bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/20'
                }`}>
                <Activity className={`h-3 w-3 ${isConnected ? 'animate-pulse' : ''}`} />
                {isConnected ? 'Live' : 'Offline'}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                {connection?.features?.reauth && (
                  <FancyButton
                    onClick={reauth}
                    title="Reauthenticate"
                    variant="ghost"
                  >
                    <ShieldCheck className="h-4 w-4" />
                  </FancyButton>
                )}

                <FancyButton
                  onClick={onOpenFilters}
                  title="Settings"
                  variant="ghost"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                </FancyButton>

                <ThemeSwitch theme={theme} setTheme={setTheme} />

                {!isConnected ? (
                  <FancyButton onClick={connect} title="Connect" variant="primary">
                    <Link2 className="h-4 w-4" />
                    <span className="hidden sm:inline ml-2">Connect</span>
                  </FancyButton>
                ) : (
                  <FancyButton onClick={disconnect} title="Disconnect" variant="danger">
                    <Link2Off className="h-4 w-4" />
                    <span className="hidden sm:inline ml-2">Disconnect</span>
                  </FancyButton>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FancyButton({
  children,
  onClick,
  title,
  variant = 'ghost'
}: {
  children: React.ReactNode
  onClick: () => void
  title: string
  variant?: 'ghost' | 'primary' | 'danger'
}) {
  const variants = {
    ghost: 'bg-white/5 hover:bg-white/10 border-white/10 hover:border-white/20 text-slate-700 dark:text-slate-200 hover:shadow-lg',
    primary: 'bg-blue-500/90 hover:bg-blue-600/90 border-blue-500/50 hover:border-blue-400/50 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40',
    danger: 'bg-red-500/90 hover:bg-red-600/90 border-red-500/50 hover:border-red-400/50 text-white shadow-lg shadow-red-500/25 hover:shadow-red-500/40'
  }

  return (
    <button
      onClick={onClick}
      title={title}
      className={`
        group relative flex items-center gap-2 px-4 py-2.5 rounded-xl
        border backdrop-blur-sm font-medium text-sm
        transition-all duration-300 hover:scale-105 active:scale-95
        ${variants[variant]}
      `}
    >
      <div className="flex items-center gap-2 relative z-10">
        {children}
      </div>

      {/* Hover effect overlay */}
      <div className="absolute inset-0 rounded-xl bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </button>
  )
}

function ThemeSwitch({ theme, setTheme }: { theme: string; setTheme: (t: string) => void }) {
  const toggle = () => setTheme(theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light')
  const icon = theme === 'dark' ? <MoonStar className="h-4 w-4" /> : theme === 'system' ? <Sun className="h-4 w-4" /> : <Sun className="h-4 w-4" />
  const title = `Theme: ${theme}`

  return (
    <FancyButton onClick={toggle} title={title} variant="ghost">
      {icon}
    </FancyButton>
  )
}

