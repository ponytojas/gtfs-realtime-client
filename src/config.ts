export type AuthFlow = 'anonymous' | 'client_credentials' | 'login'

export const defaultConfig = {
  gatewayUrl: import.meta.env.VITE_GATEWAY_URL || 'wss://gateway.example/realtime',
  authUrl: import.meta.env.VITE_AUTH_URL || 'https://auth.example',
  authFlow: (import.meta.env.VITE_AUTH_FLOW as AuthFlow) || 'anonymous',
  tenant: import.meta.env.VITE_TENANT || 'madrid',
  city: (import.meta.env.VITE_CITY as string | undefined) || undefined,
  routes: (import.meta.env.VITE_ROUTES as string | undefined)?.split(',') || undefined,
  mapboxToken: (import.meta.env as any).VITE_MAPBOX_TOKEN || '',
  mapStyle: (import.meta.env as any).VITE_MAP_STYLE || 'mapbox://styles/mapbox/light-v11',
  theme: (import.meta.env as any).VITE_THEME || 'system', // 'light' | 'dark' | 'system'

  // Client caps
  clientVersion: '2.0.0',
  capabilities: ['deltas', 'snapshots', 'h3'] as string[],

  // Rendering + behavior knobs
  deltaAnimMs: Number(import.meta.env.VITE_DELTA_ANIM_MS || 500),
  maxExtrapMs: Number(import.meta.env.VITE_MAX_EXTRAP_MS || 500),
  trailSeconds: Number(import.meta.env.VITE_TRAIL_SECONDS || 30),
  resubDebounceMs: Number(import.meta.env.VITE_RESUB_DEBOUNCE_MS || 150),
  maxVehicles: Number(import.meta.env.VITE_MAX_VEHICLES || 20000),
  showTrails: (import.meta.env.VITE_SHOW_TRAILS || 'true') === 'true',
  cluster: (import.meta.env.VITE_CLUSTER || 'false') === 'true',
  useSubprotocol: (import.meta.env.VITE_WS_SUBPROTOCOL || 'true') === 'true',
  connectOnStart: (import.meta.env.VITE_CONNECT_ON_START || 'false') === 'true',
}

export type ClientConfig = typeof defaultConfig
