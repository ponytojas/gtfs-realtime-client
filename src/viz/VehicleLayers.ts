import { useEffect, useMemo, useState } from 'react'
import { ScatterplotLayer } from '@deck.gl/layers'
import { TripsLayer } from '@deck.gl/geo-layers'
import { useRealtimeStore, computeCurrentPosition } from '../realtime/store'

export function VehicleLayers() {
  const vehicles = useRealtimeStore((s) => s.vehicles)
  const cfg = useRealtimeStore((s) => s.cfg)
  const zoom = useRealtimeStore((s) => s.viewState?.zoom ?? 10)
  const [tick, setTick] = useState(0)

  // drive animation frames for interpolation/extrapolation
  useEffect(() => {
    let raf = 0
    const loop = () => {
      setTick((t) => (t + 1) % 1_000_000)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const now = Date.now()
  const points = useMemo(() => {
    const arr: any[] = []
    for (const [, vs] of vehicles) {
      const p = computeCurrentPosition(vs, now, cfg)
      if (!p) continue
      arr.push({ ...vs.v, ...p })
      if (arr.length >= cfg.maxVehicles) break
    }
    return arr
  }, [vehicles, cfg.maxVehicles, cfg.deltaAnimMs, cfg.maxExtrapMs, tick])

  const trails = useMemo(() => {
    if (!cfg.showTrails) return []
    const arr: any[] = []
    for (const [, vs] of vehicles) {
      const path = vs.history.map((p) => [p.lon, p.lat, (p.t - (vs.history[0]?.t ?? p.t)) / 1000])
      if (path.length > 1) arr.push({ path, routeId: vs.v.routeId })
    }
    return arr
  }, [vehicles, cfg.showTrails])

  const radiusMeters = Math.max(10, Math.min(60, 2 ** (zoom - 10) * 12))

  const vehicleLayer = new ScatterplotLayer({
    id: 'vehicles',
    data: points,
    getPosition: (d: any) => [d.lon, d.lat],
    getFillColor: (d: any) => colorByRoute(d.routeId),
    getRadius: radiusMeters,
    radiusUnits: 'meters',
    pickable: true,
    updateTriggers: {
      data: [points.length, radiusMeters],
    },
  })

  const trailsLayer = new TripsLayer({
    id: 'trails',
    data: trails,
    getPath: (d: any) => d.path,
    getTimestamps: (d: any) => d.path.map((p: any) => p[2]),
    getColor: (d: any) => [80, 80, 200, 120],
    widthMinPixels: 2,
    trailLength: cfg.trailSeconds,
    currentTime: cfg.trailSeconds,
    visible: cfg.showTrails,
  })

  return [vehicleLayer, trailsLayer]
}

function colorByRoute(routeId?: string) {
  if (!routeId) return [0, 128, 255]
  let hash = 0
  for (let i = 0; i < routeId.length; i++) hash = (hash * 31 + routeId.charCodeAt(i)) >>> 0
  const r = (hash & 0xff0000) >> 16
  const g = (hash & 0x00ff00) >> 8
  const b = hash & 0x0000ff
  return [r, g, b]
}
