import { MapView } from './MapView'
import { useEffect, useState } from 'react'
import { useRealtimeStore } from '../realtime/store'
import { AppHeader } from './AppHeader'
import { FilterDrawer } from './FilterDrawer'
import { StatsHUD } from './StatsHUD'

export function App() {
  const connectOnStart = useRealtimeStore((s) => s.connectOnStart)
  const [openFilters, setOpenFilters] = useState(false)
  useEffect(() => {
    if (connectOnStart) {
      // Autoconnect if configured
      useRealtimeStore.getState().connect()
    }
  }, [connectOnStart])

  return (
    <div className="h-full w-full relative">
      <AppHeader onOpenFilters={() => setOpenFilters(true)} />
      <div className="h-full pt-20">
        <MapView />
        <StatsHUD />
      </div>
      <FilterDrawer open={openFilters} onClose={() => setOpenFilters(false)} />
    </div>
  )
}
