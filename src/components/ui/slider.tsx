import * as React from 'react'

export type SliderProps = {
  value: number
  min?: number
  max?: number
  step?: number
  onChange: (v: number) => void
}

export function Slider({ value, min = 0, max = 100, step = 1, onChange }: SliderProps) {
  return (
    <input
      type="range"
      value={value}
      min={min}
      max={max}
      step={step}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full h-1.5 bg-muted rounded-lg appearance-none cursor-pointer"
    />
  )
}

