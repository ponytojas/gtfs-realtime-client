import DeckGL from '@deck.gl/react'
import Map from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useEffect, useMemo } from 'react'
import { VehicleLayers } from '../viz/VehicleLayers'
import { useRealtimeStore } from '../realtime/store'
import { computeViewportState, viewportToBBox } from '../utils/geo'

export function MapView() {
  const viewState = useRealtimeStore((s) => s.viewState)
  const setViewState = useRealtimeStore((s) => s.setViewState)
  const layers = VehicleLayers()

  const onViewStateChange = ({ viewState: vs }: any) => {
    setViewState(vs)
  }

  const mapStyle = useRealtimeStore((s) => s.cfg.mapStyle || 'mapbox://styles/mapbox/light-v11')
  const mapboxAccessToken = useRealtimeStore((s) => s.cfg.mapboxToken || import.meta.env.VITE_MAPBOX_TOKEN)

  // Debounced resubscribe when viewport changes
  const onViewportChanged = useRealtimeStore((s) => s.onViewportChanged)
  useEffect(() => {
    const bbox = viewportToBBox(viewState)
    onViewportChanged(bbox)
  }, [viewState, onViewportChanged])

  return (
    <DeckGL
      controller={true}
      viewState={viewState}
      onViewStateChange={onViewStateChange}
      layers={layers}
      getTooltip={({ object }: any) => {
        if (!object) return null
        const v = object
        const speed = v.speedMps != null ? `${v.speedMps.toFixed(1)} m/s` : '-'
        return { text: `route ${v.routeId ?? '-'} • trip ${v.tripId ?? '-'} • ${speed}` }
      }}
    >
      <Map style={{ position: 'absolute' }} mapStyle={mapStyle} mapboxAccessToken={mapboxAccessToken} />
    </DeckGL>
  )
}
