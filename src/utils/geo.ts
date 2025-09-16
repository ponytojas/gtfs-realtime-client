import { WebMercatorViewport } from '@deck.gl/core'
// h3-js is ESM; import dynamically where needed to avoid SSR concerns

export function computeViewportState(width = window.innerWidth, height = window.innerHeight, viewState: any) {
  return new WebMercatorViewport({ ...viewState, width, height })
}

export function viewportToBBox(viewState: any, width = window.innerWidth, height = window.innerHeight) {
  const v = computeViewportState(width, height, viewState)
  const nw = v.unproject([0, 0])
  const se = v.unproject([width, height])
  const bbox = { west: nw[0], north: nw[1], east: se[0], south: se[1], zoom: viewState.zoom }
  return bbox
}

export function bboxToH3(bbox: { west: number; south: number; east: number; north: number; zoom: number }): string[] | undefined {
  // Resolution mapping heuristic from zoom
  const zoom = bbox.zoom
  const res = zoomToH3Res(zoom)
  if (res == null) return undefined
  // Build polygon of viewport bbox
  const poly = [
    [bbox.north, bbox.west],
    [bbox.north, bbox.east],
    [bbox.south, bbox.east],
    [bbox.south, bbox.west],
    [bbox.north, bbox.west],
  ]
  try {
    // dynamic import only when called in browser
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const h3 = (window as any).h3 ?? null
    if (h3 && h3.polyfill) {
      return h3.polyfill(poly, res, true)
    }
  } catch {}
  return undefined
}

export function zoomToH3Res(zoom: number) {
  if (zoom < 6) return undefined
  if (zoom < 8) return 5
  if (zoom < 10) return 6
  if (zoom < 12) return 7
  if (zoom < 14) return 8
  return 9
}

