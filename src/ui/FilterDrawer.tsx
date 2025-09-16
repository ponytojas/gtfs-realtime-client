import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { useRealtimeStore } from '@/realtime/store'
import { useState } from 'react'
import { X, Settings, Globe, Wifi, MapPin, Gauge, Sparkles } from 'lucide-react'

export function FilterDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { cfg, setCfg, isConnected, connect, disconnect, connection, reauth } = useRealtimeStore()
  const [tenant, setTenant] = useState(cfg.tenant)
  const [city, setCity] = useState(cfg.city || '')
  const [routes, setRoutes] = useState(cfg.routes?.join(',') || '')
  const [gatewayUrl, setGatewayUrl] = useState(cfg.gatewayUrl)
  const [authUrl, setAuthUrl] = useState(cfg.authUrl)
  const [authFlow, setAuthFlow] = useState(cfg.authFlow)
  const [mapboxToken, setMapboxToken] = useState(cfg.mapboxToken || '')
  const [mapStyle, setMapStyle] = useState(cfg.mapStyle || 'mapbox://styles/mapbox/light-v11')

  const apply = () => {
    setCfg({
      tenant,
      city: city || undefined,
      routes: routes ? routes.split(',').map((s) => s.trim()) : undefined,
      gatewayUrl,
      authUrl,
      authFlow,
      mapboxToken,
      mapStyle,
    })
  }

  return (
    <div className={`fixed inset-0 z-50 ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}>
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-all duration-500 ${open ? 'opacity-100' : 'opacity-0'
          }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`absolute right-0 top-0 h-full w-[480px] max-w-[90vw] transition-all duration-500 ease-out ${open ? 'translate-x-0' : 'translate-x-full'
          }`}
      >
        {/* Background with advanced glass effect */}
        <div className="absolute inset-0 bg-white/[0.02] backdrop-blur-3xl border-l border-white/[0.08] shadow-2xl shadow-black/20 dark:bg-black/[0.02] dark:border-white/[0.12] dark:shadow-white/5" />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.08] via-white/[0.02] to-transparent" />

        {/* Content */}
        <div className="relative h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/[0.08]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30">
                <Settings className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 dark:from-white dark:via-slate-200 dark:to-white bg-clip-text text-transparent">
                  Settings & Filters
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Configure your transit tracking experience
                </p>
              </div>
            </div>

            <FancyButton onClick={onClose} variant="ghost" size="sm">
              <X className="h-4 w-4" />
            </FancyButton>
          </div>

          {/* Content scroll area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            <FancySection
              title="Data Scope"
              description="Define what transit data to track"
              icon={Globe}
              color="blue"
            >
              <div className="space-y-4">
                <FancyField label="Tenant ID">
                  <FancyInput
                    value={tenant}
                    onChange={(e) => setTenant(e.target.value)}
                    placeholder="Enter tenant identifier"
                  />
                </FancyField>
                <FancyField label="City Filter">
                  <FancyInput
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., madrid, barcelona"
                  />
                </FancyField>
                <FancyField label="Route IDs">
                  <FancyInput
                    value={routes}
                    onChange={(e) => setRoutes(e.target.value)}
                    placeholder="e.g., r-10, r-20, r-30"
                  />
                </FancyField>
              </div>
            </FancySection>

            <FancySection
              title="Connection"
              description="Configure real-time data sources"
              icon={Wifi}
              color="green"
            >
              <div className="space-y-4">
                <FancyField label="WebSocket Gateway">
                  <FancyInput
                    value={gatewayUrl}
                    onChange={(e) => setGatewayUrl(e.target.value)}
                    placeholder="wss://gateway.example/realtime"
                    isUrl
                  />
                </FancyField>
                <FancyField label="Authentication URL">
                  <FancyInput
                    value={authUrl}
                    onChange={(e) => setAuthUrl(e.target.value)}
                    placeholder="https://auth.example"
                    isUrl
                  />
                </FancyField>
                <FancyField label="Authentication Method">
                  <FancySelect value={authFlow} onChange={(e) => setAuthFlow(e.target.value as any)}>
                    <option value="anonymous">Anonymous Access</option>
                    <option value="client_credentials">Client Credentials</option>
                    <option value="login">User Login</option>
                  </FancySelect>
                </FancyField>

                {/* Connection Actions */}
                <div className="flex gap-3 pt-4">
                  <FancyButton onClick={apply} variant="secondary" className="flex-1">
                    Apply Changes
                  </FancyButton>
                  {!isConnected ? (
                    <FancyButton onClick={connect} variant="primary" className="flex-1">
                      Connect
                    </FancyButton>
                  ) : (
                    <>
                      <FancyButton onClick={disconnect} variant="danger" className="flex-1">
                        Disconnect
                      </FancyButton>
                      {connection?.features?.reauth && (
                        <FancyButton onClick={reauth} variant="ghost">
                          Reauth
                        </FancyButton>
                      )}
                    </>
                  )}
                </div>
              </div>
            </FancySection>

            <FancySection
              title="Map Configuration"
              description="Customize map appearance and behavior"
              icon={MapPin}
              color="purple"
            >
              <div className="space-y-4">
                <FancyField label="Mapbox Access Token">
                  <FancyInput
                    value={mapboxToken}
                    onChange={(e) => setMapboxToken(e.target.value)}
                    placeholder="pk.***"
                    isSecret
                  />
                </FancyField>
                <FancyField label="Map Style">
                  <FancyInput
                    value={mapStyle}
                    onChange={(e) => setMapStyle(e.target.value)}
                    placeholder="mapbox://styles/mapbox/light-v11"
                    isUrl
                  />
                </FancyField>
              </div>
            </FancySection>

            <FancySection
              title="Display Options"
              description="Configure visual elements"
              icon={Sparkles}
              color="orange"
            >
              <div className="space-y-4">
                <FancyToggle
                  label="Vehicle Trails"
                  description="Show movement history"
                  checked={!!cfg.showTrails}
                  onChange={(v) => setCfg({ showTrails: v })}
                />
                <FancyToggle
                  label="Server Clustering"
                  description="Group nearby vehicles"
                  checked={!!cfg.cluster}
                  onChange={(v) => setCfg({ cluster: v })}
                />
              </div>
            </FancySection>

            <FancySection
              title="Performance"
              description="Fine-tune system performance"
              icon={Gauge}
              color="red"
            >
              <div className="space-y-6">
                <FancySlider
                  label="Maximum Vehicles"
                  description="Limit displayed vehicles for performance"
                  value={cfg.maxVehicles}
                  min={100}
                  max={50000}
                  step={100}
                  onChange={(v) => setCfg({ maxVehicles: v })}
                />
                <FancySlider
                  label="Trail Duration"
                  description="How long trails persist (seconds)"
                  value={cfg.trailSeconds}
                  min={0}
                  max={120}
                  step={5}
                  onChange={(v) => setCfg({ trailSeconds: v })}
                />
                <FancySlider
                  label="Animation Window"
                  description="Smooth movement timing (milliseconds)"
                  value={cfg.deltaAnimMs}
                  min={0}
                  max={2000}
                  step={50}
                  onChange={(v) => setCfg({ deltaAnimMs: v })}
                />
                <FancySlider
                  label="Max Extrapolation"
                  description="Predict movement beyond last update"
                  value={cfg.maxExtrapMs}
                  min={0}
                  max={2000}
                  step={50}
                  onChange={(v) => setCfg({ maxExtrapMs: v })}
                />
                <FancySlider
                  label="Resubscribe Debounce"
                  description="Delay before updating filters"
                  value={cfg.resubDebounceMs}
                  min={0}
                  max={1000}
                  step={25}
                  onChange={(v) => setCfg({ resubDebounceMs: v })}
                />
              </div>
            </FancySection>
          </div>
        </div>
      </div>
    </div>
  )
}

function FancySection({
  title,
  description,
  icon: Icon,
  color,
  children
}: {
  title: string
  description: string
  icon: any
  color: 'blue' | 'green' | 'purple' | 'orange' | 'red'
  children: React.ReactNode
}) {
  const colorClasses = {
    blue: 'from-blue-500/10 to-blue-600/5 border-blue-500/20',
    green: 'from-emerald-500/10 to-emerald-600/5 border-emerald-500/20',
    purple: 'from-purple-500/10 to-purple-600/5 border-purple-500/20',
    orange: 'from-orange-500/10 to-orange-600/5 border-orange-500/20',
    red: 'from-red-500/10 to-red-600/5 border-red-500/20'
  }

  return (
    <div className="group relative">
      {/* Background */}
      <div className="absolute inset-0 rounded-2xl bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] shadow-lg shadow-black/5 dark:bg-black/[0.02] dark:border-white/[0.08]" />

      {/* Colored gradient overlay */}
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${colorClasses[color]} border`} />

      {/* Content */}
      <div className="relative p-6">
        <div className="flex items-start gap-4 mb-6">
          <div className={`p-2 rounded-xl bg-gradient-to-br ${colorClasses[color]} border`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
              {title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {description}
            </p>
          </div>
        </div>
        {children}
      </div>
    </div>
  )
}

function FancyField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </Label>
      {children}
    </div>
  )
}

function FancyInput({
  value,
  onChange,
  placeholder,
  isUrl = false,
  isSecret = false
}: {
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder: string
  isUrl?: boolean
  isSecret?: boolean
}) {
  return (
    <div className="relative group">
      <Input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        type={isSecret ? 'password' : 'text'}
        className={`
          bg-white/5 border-white/10 backdrop-blur-sm
          focus:bg-white/10 focus:border-white/20
          transition-all duration-300
          ${isUrl ? 'font-mono text-sm' : ''}
          ${isSecret ? 'font-mono' : ''}
        `}
      />
      <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </div>
  )
}

function FancySelect({ value, onChange, children }: { value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; children: React.ReactNode }) {
  return (
    <div className="relative group">
      <Select
        value={value}
        onChange={onChange}
        className="bg-white/5 border-white/10 backdrop-blur-sm focus:bg-white/10 focus:border-white/20 transition-all duration-300"
      >
        {children}
      </Select>
      <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </div>
  )
}

function FancyToggle({
  label,
  description,
  checked,
  onChange
}: {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300">
      <div className="flex-1">
        <div className="font-medium text-slate-900 dark:text-white">
          {label}
        </div>
        <div className="text-sm text-slate-600 dark:text-slate-400">
          {description}
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

function FancySlider({
  label,
  description,
  value,
  min,
  max,
  step,
  onChange
}: {
  label: string
  description: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
}) {
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300">
      <div className="flex items-center justify-between mb-3">
        <div className="flex-1">
          <div className="font-medium text-slate-900 dark:text-white">
            {label}
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400">
            {description}
          </div>
        </div>
        <div className="ml-4">
          <Input
            type="number"
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-20 h-8 text-xs bg-white/5 border-white/10 font-mono"
          />
        </div>
      </div>
      <div className="px-2">
        <Slider value={value} min={min} max={max} step={step} onChange={onChange} />
      </div>
    </div>
  )
}

function FancyButton({
  children,
  onClick,
  variant = 'ghost',
  size = 'default',
  className = ''
}: {
  children: React.ReactNode
  onClick: () => void
  variant?: 'ghost' | 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'default'
  className?: string
}) {
  const variants = {
    ghost: 'bg-white/5 hover:bg-white/10 border-white/10 hover:border-white/20 text-slate-700 dark:text-slate-200',
    primary: 'bg-blue-500/90 hover:bg-blue-600/90 border-blue-500/50 hover:border-blue-400/50 text-white shadow-lg shadow-blue-500/25',
    secondary: 'bg-slate-500/20 hover:bg-slate-500/30 border-slate-500/30 hover:border-slate-400/40 text-slate-700 dark:text-slate-200',
    danger: 'bg-red-500/90 hover:bg-red-600/90 border-red-500/50 hover:border-red-400/50 text-white shadow-lg shadow-red-500/25'
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    default: 'px-4 py-2'
  }

  return (
    <button
      onClick={onClick}
      className={`
        relative flex items-center gap-2 rounded-xl border backdrop-blur-sm font-medium
        transition-all duration-300 hover:scale-105 active:scale-95
        ${variants[variant]} ${sizes[size]} ${className}
      `}
    >
      {children}
    </button>
  )
}

