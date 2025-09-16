export type Vehicle = {
  vehicleId: string
  tripId?: string
  routeId?: string
  city?: string
  lat: number
  lon: number
  bearing?: number
  speedMps?: number
  progress?: number
  timestamp: number
  serverIngestTime?: number
}

export type HelloMsg = {
  type: 'hello'
  clientVersion: string
  city?: string
  routes?: string[]
  capabilities: string[]
  time: number
}

export type SubscribeMsg = {
  type: 'subscribe'
  subscriptionId: string
  cells?: { h3: string[] }
  bbox?: { west: number; south: number; east: number; north: number }
  zoom?: number
}

export type UnsubscribeMsg = { type: 'unsubscribe'; subscriptionId: string }
export type PingMsg = { type: 'ping'; t: number }
export type ReauthMsg = { type: 'reauth'; accessToken: string }

export type WelcomeMsg = {
  type: 'welcome'
  serverTime: number
  minIntervalMs?: number
  maxVehiclesPerClient?: number
  protocolVersion?: string
  features?: { reauth?: boolean }
}

export type SnapshotMsg = {
  type: 'snapshot'
  sequence: number
  generatedAt: number
  vehicles: Vehicle[]
}

export type DeltaMsg = {
  type: 'delta'
  sequence: number
  serverTime: number
  upserts?: Vehicle[]
  deletes?: string[]
}

export type PongMsg = { type: 'pong'; t: number; serverTime: number }

export type ErrorMsg = {
  type: 'error'
  code:
    | 'RATE_LIMIT'
    | 'INVALID_SUBSCRIPTION'
    | 'UNAUTHORIZED'
    | 'PAYLOAD_TOO_LARGE'
    | 'TOKEN_EXPIRED'
  message: string
}

export type InboundMsg = WelcomeMsg | SnapshotMsg | DeltaMsg | PongMsg | ErrorMsg
export type OutboundMsg = HelloMsg | SubscribeMsg | UnsubscribeMsg | PingMsg | ReauthMsg

