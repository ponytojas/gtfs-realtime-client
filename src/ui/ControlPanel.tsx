import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { useRealtimeStore } from '@/realtime/store'
import { useState } from 'react'

export function ControlPanel() {
  const { connect, disconnect, connection, cfg, setCfg, reauth, isConnected } = useRealtimeStore()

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
    <Card className="space-y-2">
      <CardHeader>
        <CardTitle>Realtime Vehicle Map</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <Label>Tenant</Label>
            <Input className="mt-1" value={tenant} onChange={(e) => setTenant(e.target.value)} />
          </div>
          <div>
            <Label>City</Label>
            <Input className="mt-1" value={city} onChange={(e) => setCity(e.target.value)} placeholder="madrid" />
          </div>
          <div className="col-span-2">
            <Label>Routes (comma)</Label>
            <Input className="mt-1" value={routes} onChange={(e) => setRoutes(e.target.value)} placeholder="r-10,r-20" />
          </div>
          <div className="col-span-2">
            <Label>Gateway WS URL</Label>
            <Input className="mt-1" value={gatewayUrl} onChange={(e) => setGatewayUrl(e.target.value)} placeholder="wss://gateway.example/realtime" />
          </div>
          <div className="col-span-2">
            <Label>Auth Base URL</Label>
            <Input className="mt-1" value={authUrl} onChange={(e) => setAuthUrl(e.target.value)} placeholder="https://auth.example" />
          </div>
          <div className="col-span-2">
            <Label>Auth Flow</Label>
            <Select className="mt-1" value={authFlow} onChange={(e) => setAuthFlow(e.target.value as any)}>
              <option value="anonymous">anonymous</option>
              <option value="client_credentials">client_credentials</option>
              <option value="login">login</option>
            </Select>
          </div>
          <div className="col-span-2">
            <Label>Mapbox Token</Label>
            <Input className="mt-1" value={mapboxToken} onChange={(e) => setMapboxToken(e.target.value)} placeholder="pk.***" />
          </div>
          <div className="col-span-2">
            <Label>Map Style</Label>
            <Input className="mt-1" value={mapStyle} onChange={(e) => setMapStyle(e.target.value)} placeholder="mapbox://styles/mapbox/light-v11" />
          </div>
          <div className="col-span-2 flex gap-2">
            <Button variant="secondary" onClick={apply}>Apply</Button>
            {!isConnected && (
              <Button onClick={connect}>Connect</Button>
            )}
            {isConnected && (
              <>
                <Button variant="destructive" onClick={disconnect}>Disconnect</Button>
                {connection?.features?.reauth && (
                  <Button variant="outline" onClick={reauth}>Reauth</Button>
                )}
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <Toggle label="Trails" prop="showTrails" />
          <Toggle label="Cluster (server)" prop="cluster" />
          <SliderRow label="Max vehicles" prop="maxVehicles" min={100} max={50000} step={100} />
          <SliderRow label="Trail length (s)" prop="trailSeconds" min={0} max={120} step={5} />
          <SliderRow label="Anim window (ms)" prop="deltaAnimMs" min={0} max={2000} step={50} />
          <SliderRow label="Max extrapol. (ms)" prop="maxExtrapMs" min={0} max={2000} step={50} />
          <SliderRow label="Resub debounce (ms)" prop="resubDebounceMs" min={0} max={1000} step={25} />
        </div>
      </CardContent>
    </Card>
  )
}

function Toggle({ label, prop }: { label: string; prop: keyof ReturnType<typeof useRealtimeStore>['cfg'] }) {
  const value = useRealtimeStore((s) => s.cfg[prop] as boolean)
  const setCfg = useRealtimeStore((s) => s.setCfg)
  return (
    <div className="flex items-center justify-between gap-2">
      <span>{label}</span>
      <Switch checked={!!value} onCheckedChange={(v) => setCfg({ [prop]: v } as any)} />
    </div>
  )
}

function SliderRow({ label, prop, min, max, step }: { label: string; prop: keyof ReturnType<typeof useRealtimeStore>['cfg']; min: number; max: number; step: number }) {
  const value = useRealtimeStore((s) => Number(s.cfg[prop] as number))
  const setCfg = useRealtimeStore((s) => s.setCfg)
  return (
    <div className="flex items-center gap-3">
      <span className="w-40 truncate" title={String(label)}>{label}</span>
      <div className="flex-1"><Slider value={value} min={min} max={max} step={step} onChange={(v) => setCfg({ [prop]: v } as any)} /></div>
      <Input type="number" className="w-24" value={value} onChange={(e) => setCfg({ [prop]: Number(e.target.value) } as any)} />
    </div>
  )
}
