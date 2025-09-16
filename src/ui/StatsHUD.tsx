import { Badge } from '@/components/ui/badge'
import { useRealtimeStore } from '@/realtime/store'
import { TrendingUp, TrendingDown, Car, Trash2, Hash, Clock, Zap } from 'lucide-react'

export function StatsHUD() {
  const { stats, isConnected } = useRealtimeStore()

  return (
    <div className="pointer-events-none fixed left-6 bottom-6 z-40">
      <div className="flex flex-col gap-4 max-w-sm">
        {/* Connection Status Card */}
        <FancyCard>
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className={`h-3 w-3 rounded-full transition-all duration-500 ${isConnected ? 'bg-emerald-500 shadow-lg shadow-emerald-500/50' : 'bg-red-500 shadow-lg shadow-red-500/50'
                }`} />
              {isConnected && (
                <div className="absolute inset-0 h-3 w-3 rounded-full bg-emerald-400 animate-ping opacity-20" />
              )}
            </div>
            <div className="flex-1">
              <div className={`font-semibold text-sm ${isConnected ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'
                }`}>
                {isConnected ? 'Live Connection' : 'Disconnected'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {isConnected ? 'Receiving real-time data' : 'No data stream'}
              </div>
            </div>
            <Zap className={`h-4 w-4 ${isConnected ? 'text-emerald-500 animate-pulse' : 'text-red-500'}`} />
          </div>
        </FancyCard>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={Car}
            label="Vehicles"
            value={stats.vehicles}
            trend="neutral"
            color="blue"
          />
          <StatCard
            icon={TrendingUp}
            label="Updates"
            value={stats.upserts}
            trend="up"
            color="green"
          />
          <StatCard
            icon={Trash2}
            label="Deletes"
            value={stats.deletes}
            trend="down"
            color="red"
          />
          {stats.sequence != null && (
            <StatCard
              icon={Hash}
              label="Sequence"
              value={stats.sequence}
              trend="neutral"
              color="purple"
            />
          )}
        </div>

        {/* Clock Drift Card */}
        <FancyCard>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Clock className="h-4 w-4 text-orange-500" />
              <div className="absolute -inset-1 bg-orange-500/20 rounded-full animate-ping opacity-50" />
            </div>
            <div className="flex-1">
              <div className="font-semibold text-sm text-orange-700 dark:text-orange-300">
                Clock Drift
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Server synchronization
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-sm font-bold text-orange-600 dark:text-orange-400">
                {stats.clockDriftMs}ms
              </div>
            </div>
          </div>
        </FancyCard>
      </div>
    </div>
  )
}

function FancyCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="group relative">
      {/* Background blur layer */}
      <div className="absolute inset-0 rounded-2xl bg-white/[0.02] backdrop-blur-2xl border border-white/[0.08] shadow-2xl shadow-black/10 dark:bg-black/[0.02] dark:border-white/[0.12] dark:shadow-white/5" />

      {/* Gradient overlay */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.05] to-transparent opacity-50" />

      {/* Content */}
      <div className="relative p-4 rounded-2xl">
        {children}
      </div>

      {/* Hover effect */}
      <div className="absolute inset-0 rounded-2xl bg-white/5 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-105" />
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  color
}: {
  icon: any
  label: string
  value: number
  trend: 'up' | 'down' | 'neutral'
  color: 'blue' | 'green' | 'red' | 'purple' | 'orange'
}) {
  const colorClasses = {
    blue: {
      icon: 'text-blue-500',
      bg: 'from-blue-500/10 to-blue-600/5',
      border: 'border-blue-500/20',
      text: 'text-blue-700 dark:text-blue-300'
    },
    green: {
      icon: 'text-emerald-500',
      bg: 'from-emerald-500/10 to-emerald-600/5',
      border: 'border-emerald-500/20',
      text: 'text-emerald-700 dark:text-emerald-300'
    },
    red: {
      icon: 'text-red-500',
      bg: 'from-red-500/10 to-red-600/5',
      border: 'border-red-500/20',
      text: 'text-red-700 dark:text-red-300'
    },
    purple: {
      icon: 'text-purple-500',
      bg: 'from-purple-500/10 to-purple-600/5',
      border: 'border-purple-500/20',
      text: 'text-purple-700 dark:text-purple-300'
    },
    orange: {
      icon: 'text-orange-500',
      bg: 'from-orange-500/10 to-orange-600/5',
      border: 'border-orange-500/20',
      text: 'text-orange-700 dark:text-orange-300'
    }
  }

  const trendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : null

  return (
    <div className="group relative">
      {/* Background */}
      <div className="absolute inset-0 rounded-xl bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] shadow-lg shadow-black/5 dark:bg-black/[0.02] dark:border-white/[0.12]" />

      {/* Colored gradient overlay */}
      <div className={`absolute inset-0 rounded-xl bg-gradient-to-br ${colorClasses[color].bg} ${colorClasses[color].border} border`} />

      {/* Content */}
      <div className="relative p-3 rounded-xl">
        <div className="flex items-start justify-between mb-2">
          <Icon className={`h-4 w-4 ${colorClasses[color].icon}`} />
          {trendIcon && (
            <div className={`h-3 w-3 ${trend === 'up' ? 'text-emerald-500' : 'text-red-500'
              } animate-pulse`}>
              {trendIcon === TrendingUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            </div>
          )}
        </div>

        <div className="space-y-1">
          <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {label}
          </div>
          <div className={`text-lg font-bold ${colorClasses[color].text}`}>
            {value.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Hover effect */}
      <div className="absolute inset-0 rounded-xl bg-white/5 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-105" />
    </div>
  )
}

