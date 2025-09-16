Realtime Vehicle Map — Deck.GL Client (WebSocket Deltas)

Overview
- React + Vite + TypeScript app that renders live vehicle positions and optional trails using Deck.GL.
- Subscribes to viewport-filtered, batched deltas via WebSocket from a Realtime Map Gateway.
- Authenticates via JWT from your Auth service before opening the WebSocket.

Tech
- Deck.GL + react-map-gl (Mapbox basemap)
- Tailwind CSS v4 + shadcn/ui setup (CLI initialized; components optional)
- Zustand store for in-memory state and smoothing

Quickstart
1) Install deps
   pnpm install

2) Run dev server
   pnpm dev

3) Configure endpoints
   - Set env vars in a .env.local or use the Control Panel in the app:
     VITE_GATEWAY_URL=wss://gateway.example/realtime
     VITE_AUTH_URL=https://auth.example
     VITE_TENANT=madrid
     VITE_MAPBOX_TOKEN=pk.***
     VITE_MAP_STYLE=mapbox://styles/mapbox/light-v11
   - Auth flow defaults to anonymous; switch to client_credentials or login in the Control Panel if needed.

Build
   pnpm build
   pnpm preview

Config Knobs (env or UI)
- VITE_DELTA_ANIM_MS (default 500)
- VITE_MAX_EXTRAP_MS (default 500)
- VITE_TRAIL_SECONDS (default 30)
- VITE_RESUB_DEBOUNCE_MS (default 150)
- VITE_MAX_VEHICLES (default 20000)
- VITE_SHOW_TRAILS (default true)
- VITE_CLUSTER (default false)
- VITE_WS_SUBPROTOCOL (default true, uses Sec-WebSocket-Protocol: "jwt,<JWT>")
- VITE_CONNECT_ON_START (default false)

- Notes
- The browser cannot set Authorization headers for WebSocket upgrade. This client uses the Sec-WebSocket-Protocol subprotocol (preferred) or a token query param fallback.
- The client dedupes by increasing sequence number and keeps a bounded Map<vehicleId, VehicleState> with a ring buffer for trails.
- Interpolation/extrapolation smooths motion between delta ticks with a short extrapolation window to hide jitter.

Security
- JWT is kept in memory only and refreshed if exp < 60s; on refresh the client re-authenticates (REAUTH) if the gateway supports it.

Troubleshooting
- If Tailwind v4 PostCSS error appears, ensure @tailwindcss/postcss is installed (this project already includes it).
- If shadcn components are desired, run: pnpm dlx shadcn@latest add button input select switch slider tooltip card label
