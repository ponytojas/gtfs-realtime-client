import { create } from 'zustand'
import { ClientConfig, defaultConfig } from '../config'
import { DeltaMsg, InboundMsg, SnapshotMsg, Vehicle } from './types'
import { RealtimeClient, type ViewportBBox } from './client'
import { bboxToH3, viewportToBBox } from '../utils/geo'

type VehiclePoint = { t: number; lat: number; lon: number; bearing?: number; speedMps?: number }

type VehicleState = {
  v: Vehicle
  history: VehiclePoint[] // ring buffer (time-ordered, bounded)
  lastUpdateSeq: number
  lastServerTime?: number
}

type Connection = {
  minIntervalMs?: number
  features?: { reauth?: boolean }
}

type Stats = {
  vehicles: number
  upserts: number
  deletes: number
  sequence?: number
  clockDriftMs: number
}

type Store = {
  cfg: ClientConfig
  setCfg: (patch: Partial<ClientConfig>) => void
  connectOnStart: boolean
  connection?: Connection
  isConnected: boolean
  connect: () => Promise<void>
  disconnect: () => void
  reauth: () => Promise<void>
  subscribeViewport: (bbox: ViewportBBox) => void
  onViewportChanged: (bbox: ViewportBBox) => void
  lastBBox?: ViewportBBox
  viewState: any
  setViewState: (v: any) => void
  vehicles: Map<string, VehicleState>
  stats: Stats
}

const initViewState = { longitude: -3.7037, latitude: 40.4167, zoom: 11, pitch: 0, bearing: 0 }

let client: RealtimeClient | undefined
let resubTimer: number | undefined
let lastAppliedSeq = 0
let clockDriftMs = 0
let cleanupTimer: number | undefined

export const useRealtimeStore = create<Store>((set, get) => ({
  cfg: defaultConfig,
  setCfg: (patch) => set((s) => ({ cfg: { ...s.cfg, ...patch } })),
  connectOnStart: defaultConfig.connectOnStart,
  connection: undefined,
  isConnected: false,
  connect: async () => {
    const s = get()
    if (!client) client = new RealtimeClient(s.cfg, {
      onMsg: (m) => handleInbound(m, set, get),
      onOpenClose: ({ open, info }) => {
        set({ isConnected: open, connection: info })
      },
    })
    client.setConfig(get().cfg)
    await client.connect()
    if (cleanupTimer) window.clearInterval(cleanupTimer)
    cleanupTimer = window.setInterval(() => cleanupOldVehicles(get), 60000)
    // Ensure we subscribe to current viewport immediately on first connect
    const lb = get().lastBBox ?? viewportToBBox(get().viewState)
    get().subscribeViewport(lb)
  },
  disconnect: () => {
    client?.disconnect()
    if (cleanupTimer) window.clearInterval(cleanupTimer)
  },
  reauth: async () => {
    await client?.reauth()
  },
  subscribeViewport: (bbox) => {
    const s = get()
    // Remember last requested bbox so we can send it after connect
    set({ lastBBox: bbox })
    // Prefer H3 when zoomed in enough
    const h3 = bboxToH3(bbox)
    client?.subscribeViewport(bbox, h3)
  },
  onViewportChanged: (bbox) => {
    if (resubTimer) window.clearTimeout(resubTimer)
    const ms = get().cfg.resubDebounceMs
    resubTimer = window.setTimeout(() => get().subscribeViewport(bbox), ms)
  },
  viewState: initViewState,
  setViewState: (v) => set({ viewState: v }),
  vehicles: new Map(),
  stats: { vehicles: 0, upserts: 0, deletes: 0, sequence: undefined, clockDriftMs: 0 },
}))

function handleInbound(msg: InboundMsg, set: any, get: any) {
  if (msg.type === 'snapshot') return applySnapshot(msg as SnapshotMsg, set, get)
  if (msg.type === 'delta') return applyDelta(msg as DeltaMsg, set, get)
  if (msg.type === 'pong') {
    const now = Date.now()
    const rtt = now - msg.t
    clockDriftMs = msg.serverTime - (now - rtt / 2)
    set((s: Store) => ({ stats: { ...s.stats, clockDriftMs: Math.round(clockDriftMs) } }))
  }
}

function applySnapshot(snap: SnapshotMsg, set: any, get: any) {
  if (snap.sequence <= lastAppliedSeq) return
  lastAppliedSeq = snap.sequence
  const map = new Map<string, VehicleState>()
  for (const v of snap.vehicles) {
    map.set(v.vehicleId, {
      v,
      history: [{ t: v.timestamp, lat: v.lat, lon: v.lon, bearing: v.bearing, speedMps: v.speedMps }],
      lastUpdateSeq: snap.sequence,
    })
  }
  set((s: Store) => ({ vehicles: map, stats: { ...s.stats, vehicles: map.size, sequence: lastAppliedSeq } }))
}

function applyDelta(delta: DeltaMsg, set: any, get: any) {
  if (delta.sequence <= lastAppliedSeq) return
  const state = get() as Store
  const map = state.vehicles
  let up = 0
  let del = 0

  // Upserts
  for (const v of delta.upserts || []) {
    up++
    const prev = map.get(v.vehicleId)
    const hist = prev?.history || []
    const point = { t: v.timestamp, lat: v.lat, lon: v.lon, bearing: v.bearing, speedMps: v.speedMps }
    const newHist = pushRing(hist, point, state.cfg.trailSeconds * 1000)
    map.set(v.vehicleId, {
      v,
      history: newHist,
      lastUpdateSeq: delta.sequence,
      lastServerTime: delta.serverTime,
    })
  }

  // Deletes
  for (const id of delta.deletes || []) {
    del++
    map.delete(id)
  }

  lastAppliedSeq = delta.sequence
  set((s: Store) => ({
    vehicles: new Map(map),
    stats: {
      ...s.stats,
      vehicles: map.size,
      upserts: s.stats.upserts + up,
      deletes: s.stats.deletes + del,
      sequence: lastAppliedSeq,
    },
  }))
}

function pushRing(history: VehiclePoint[], point: VehiclePoint, windowMs: number): VehiclePoint[] {
  const cutoff = point.t - windowMs
  const next = [...history, point].filter((p) => p.t >= cutoff)
  // bound size
  if (next.length > 600) next.splice(0, next.length - 600)
  return next
}

// Rendering helpers
export function computeCurrentPosition(v: VehicleState, now: number, cfg: ClientConfig) {
  const hist = v.history
  if (hist.length === 0) return null
  if (hist.length === 1) return hist[0]
  const last = hist[hist.length - 1]
  const prev = hist[hist.length - 2]
  const serverNow = now + clockDriftMs
  const dt = Math.min(cfg.maxExtrapMs, Math.max(0, serverNow - last.t))

  // linear extrapolation using last speed/bearing if available, else interpolate between prev and last
  const bearingRad = (last.bearing ?? prev.bearing ?? 0) * (Math.PI / 180)
  const speed = last.speedMps ?? prev.speedMps
  if (speed && dt > 0) {
    const meters = speed * dt / 1000
    const dLat = (meters / 111111) * Math.cos(0) // small approximation
    const dLon = (meters / (111111 * Math.cos((last.lat * Math.PI) / 180))) * Math.sin(0)
    // Above quick approximation may be too naive; use bearing to distribute
    const dNorth = meters * Math.cos(bearingRad)
    const dEast = meters * Math.sin(bearingRad)
    const dLat2 = dNorth / 111111
    const dLon2 = dEast / (111111 * Math.cos((last.lat * Math.PI) / 180))
    return { t: last.t + dt, lat: last.lat + dLat2, lon: last.lon + dLon2, bearing: last.bearing, speedMps: last.speedMps }
  }
  // interpolate between prev and last
  const total = last.t - prev.t
  const alpha = total > 0 ? Math.min(1, Math.max(0, (serverNow - prev.t) / total)) : 1
  return {
    t: prev.t + alpha * total,
    lat: prev.lat + alpha * (last.lat - prev.lat),
    lon: prev.lon + alpha * (last.lon - prev.lon),
    bearing: last.bearing,
    speedMps: last.speedMps,
  }
}

function cleanupOldVehicles(get: any) {
  const state = get() as Store
  const map = state.vehicles
  const now = Date.now()
  const ttlMs = Math.max(60_000, state.cfg.trailSeconds * 4000) // ~4x trail window or min 60s
  let removed = 0
  for (const [id, vs] of map) {
    const lastT = vs.history[vs.history.length - 1]?.t ?? 0
    if (now - lastT > ttlMs) {
      map.delete(id)
      removed++
    }
  }
  if (removed) {
    useRealtimeStore.setState((s) => ({ stats: { ...s.stats, vehicles: map.size } }))
  }
}
