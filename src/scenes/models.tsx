/* eslint-disable react-refresh/only-export-components -- scene helpers export geometry alongside components */
import { Icon } from './Icon'
import { Box, Cyl, facePt, faceQuad, Led, Quad, Seg, type P3 } from './kit'
import { ELL_X, ELL_Y } from './iso'
import type { Status } from '../story/types'

export interface ModelProps { p: P3; status: Status; icon: string }

/* ---------- machines ---------- */

function Server({ p }: ModelProps) {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Box key={i} p={p} x0={-0.55} x1={0.55} y0={-0.5} y1={0.5} z0={i * 0.4} z1={i * 0.4 + 0.34}>
          {(f) => (
            <>
              {[0, 1, 2].map((j) => <Led key={j} at={facePt(f.left, 0.1 + j * 0.07, 0.5)} tone={j === 0 ? 'g' : j === 1 ? 'a' : 'b'} delay={(i + j) * 0.31} />)}
              {[0.3, 0.5, 0.7].map((v) => <Seg key={v} a={facePt(f.left, 0.5, v)} b={facePt(f.left, 0.92, v)} />)}
              <Quad pts={faceQuad(f.right, 0.16, 0.84, 0.28, 0.72)} className="bay" />
              <Seg a={facePt(f.right, 0.2, 0.5)} b={facePt(f.right, 0.8, 0.5)} />
            </>
          )}
        </Box>
      ))}
    </>
  )
}

function Db({ p }: ModelProps) {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Cyl key={i} p={p} r={0.56} z0={i * 0.36} z1={i * 0.36 + 0.3}>
          {(top, rx, ry) => {
            const lo = p(0, 0, i * 0.36 + 0.15)
            return (
              <>
                <ellipse className="ring" cx={top.x} cy={top.y} rx={rx * 0.62} ry={ry * 0.62} />
                <path className="shine" d={`M${top.x - rx * 0.8} ${top.y + ry * 0.1}A${rx * 0.85} ${ry * 0.85} 0 0 1 ${top.x - rx * 0.1} ${top.y - ry * 0.85}`} />
                <Led at={{ x: lo.x - 8, y: lo.y + ry * 0.92 }} tone="g" delay={i * 0.4} />
                <Led at={{ x: lo.x + 2, y: lo.y + ry * 1.0 }} tone="a" delay={i * 0.4 + 0.2} />
              </>
            )
          }}
        </Cyl>
      ))}
    </>
  )
}

function Laptop({ p }: ModelProps) {
  return (
    <>
      <Box p={p} x0={-0.62} x1={0.62} y0={-0.5} y1={0.5} z0={0} z1={0.08} tone="white">
        {(f) => (
          <>
            {[0.28, 0.43, 0.58].map((v) => (
              <line key={v} className="keys" x1={facePt(f.top, 0.12, v).x} y1={facePt(f.top, 0.12, v).y} x2={facePt(f.top, 0.88, v).x} y2={facePt(f.top, 0.88, v).y} />
            ))}
            <Quad pts={faceQuad(f.top, 0.38, 0.62, 0.72, 0.9)} className="pad" />
          </>
        )}
      </Box>
      <Box p={p} x0={-0.62} x1={0.62} y0={-0.56} y1={-0.5} z0={0.08} z1={1.0} tone="white">
        {(f) => {
          const q = faceQuad(f.left, 0.06, 0.94, 0.08, 0.92)
          return (
            <>
              <Quad pts={q} className="screen" />
              {[0.2, 0.34, 0.48, 0.62].map((v, i) => (
                <Seg key={v} a={facePt(f.left, 0.14, v)} b={facePt(f.left, 0.34 + (i % 3) * 0.2, v)} className={`code code--${i % 3}`} />
              ))}
              <circle className="cursor" cx={facePt(f.left, 0.78, 0.74).x} cy={facePt(f.left, 0.78, 0.74).y} r="2.2" />
            </>
          )
        }}
      </Box>
    </>
  )
}

function Cloud({ p }: ModelProps) {
  const c = p(0, 0, 0.55)
  const puffs: [number, number, number][] = [[-24, 8, 15], [-8, -3, 21], [14, 0, 19], [26, 9, 13], [2, 10, 15], [-12, 12, 12]]
  return (
    <g className="cloud">
      <ellipse className="drop" cx={c.x} cy={p(0, 0, 0).y + 6} rx="34" ry="9" />
      <g transform={`translate(${c.x} ${c.y})`}><g className="cloud__bob">
        {puffs.map(([x, y, r], i) => <circle key={`o${i}`} className="puff puff--edge" cx={x} cy={y} r={r + 2.2} />)}
        {puffs.map(([x, y, r], i) => <circle key={`f${i}`} className="puff" cx={x} cy={y} r={r} />)}
        <path className="shine" d="M-20 -4A14 14 0 0 1 -8 -16" />
        <path className="cloud__arrow" d="M-6 14v-7m-3 3l3-4 3 4M8 6v7m-3-3l3 4 3-4" />
      </g></g>
    </g>
  )
}

function Router({ p }: ModelProps) {
  const top = p(0, 0, 1.05)
  return (
    <>
      <Box p={p} x0={-0.45} x1={-0.35} y0={-0.34} y1={-0.24} z0={0.2} z1={0.95} tone="dark" />
      <Box p={p} x0={0.35} x1={0.45} y0={-0.34} y1={-0.24} z0={0.2} z1={0.95} tone="dark" />
      <Box p={p} x0={-0.65} x1={0.65} y0={-0.42} y1={0.42} z0={0} z1={0.22}>
        {(f) => (
          <>
            {[0, 1, 2, 3].map((j) => <Led key={j} at={facePt(f.left, 0.12 + j * 0.07, 0.5)} tone={j % 2 ? 'a' : 'g'} delay={j * 0.25} />)}
            <Seg a={facePt(f.left, 0.55, 0.5)} b={facePt(f.left, 0.92, 0.5)} />
            <Quad pts={faceQuad(f.right, 0.2, 0.8, 0.3, 0.7)} className="bay" />
          </>
        )}
      </Box>
      <g className="waves" transform={`translate(${top.x} ${top.y})`}>
        {[10, 18, 26].map((r, i) => <path key={r} className={`wave wave--${i}`} d={`M${-r * 0.8} ${-r * 0.5}A${r} ${r} 0 0 1 ${r * 0.8} ${-r * 0.5}`} />)}
      </g>
    </>
  )
}

function Crowd({ p }: ModelProps) {
  const people: [number, number, number][] = [[-0.45, -0.4, 0], [0.02, -0.46, 1], [0.46, -0.36, 2], [-0.4, 0.02, 3], [0.05, 0.0, 4], [0.45, 0.06, 0], [-0.42, 0.44, 1], [0.0, 0.46, 2], [0.42, 0.44, 3]]
  return (
    <g className="crowd">
      {[...people].sort((a, b) => a[0] + a[1] - (b[0] + b[1])).map(([x, y, c], i) => {
        const b = p(x, y, 0)
        return (
          <g key={i} className={`fig fig--${c}`} style={{ animationDelay: `${i * 0.23}s` }}>
            <ellipse className="drop" cx={b.x} cy={b.y + 1} rx="8" ry="3" />
            <rect className="fig__body" x={b.x - 5.5} y={b.y - 17} width="11" height="17" rx="5" />
            <circle className="fig__head" cx={b.x} cy={b.y - 22.5} r="5.6" />
          </g>
        )
      })}
    </g>
  )
}

function Phone({ p }: ModelProps) {
  return (
    <Box p={p} x0={-0.1} x1={0.1} y0={-0.34} y1={0.34} z0={0} z1={1.05} tone="white">
      {(f) => (
        <>
          <Quad pts={faceQuad(f.right, 0.1, 0.9, 0.06, 0.88)} className="screen" />
          {[0.2, 0.32, 0.44].map((v, i) => <Seg key={v} a={facePt(f.right, 0.2, v)} b={facePt(f.right, 0.55 + i * 0.12, v)} className={`code code--${i}`} />)}
          <Quad pts={faceQuad(f.right, 0.2, 0.8, 0.56, 0.76)} className="tile" />
          <circle className="cursor" cx={facePt(f.right, 0.5, 0.95).x} cy={facePt(f.right, 0.5, 0.95).y} r="1.6" />
        </>
      )}
    </Box>
  )
}

function Tv({ p }: ModelProps) {
  return (
    <>
      <Box p={p} x0={-0.32} x1={0.32} y0={-0.32} y1={0.32} z0={0} z1={0.08} tone="white" />
      <Box p={p} x0={-0.06} x1={0.06} y0={-0.1} y1={0.1} z0={0.08} z1={0.34} tone="white" />
      <Box p={p} x0={-0.1} x1={0.1} y0={-0.72} y1={0.72} z0={0.32} z1={1.1} tone="white">
        {(f) => (
          <>
            <Quad pts={faceQuad(f.right, 0.05, 0.95, 0.08, 0.92)} className="screen" />
            <Quad pts={faceQuad(f.right, 0.12, 0.5, 0.2, 0.5)} className="tile tile--0" />
            <Quad pts={faceQuad(f.right, 0.55, 0.88, 0.2, 0.5)} className="tile tile--1" />
            <Seg a={facePt(f.right, 0.12, 0.7)} b={facePt(f.right, 0.7, 0.7)} className="code code--1" />
          </>
        )}
      </Box>
    </>
  )
}

function Camera({ p }: ModelProps) {
  return (
    <>
      <Box p={p} x0={-0.05} x1={0.05} y0={-0.05} y1={0.05} z0={0} z1={0.12} tone="dark" />
      <Box p={p} x0={-0.38} x1={0.38} y0={-0.46} y1={0.46} z0={0.12} z1={0.62} tone="white">
        {(f) => {
          const c = facePt(f.right, 0.5, 0.52)
          return (
            <>
              <circle className="lens lens--o" cx={c.x} cy={c.y} r="10.5" />
              <circle className="lens lens--i" cx={c.x} cy={c.y} r="6" />
              <circle className="lens__shine" cx={c.x - 2} cy={c.y - 2} r="1.8" />
              <Quad pts={faceQuad(f.top, 0.12, 0.34, 0.15, 0.4)} className="flash" />
              <Led at={facePt(f.left, 0.12, 0.2)} tone="a" />
            </>
          )
        }}
      </Box>
    </>
  )
}

function Container({ p }: ModelProps) {
  return (
    <Box p={p} x0={-0.72} x1={0.72} y0={-0.42} y1={0.42} z0={0} z1={0.74}>
      {(f) => (
        <>
          {Array.from({ length: 9 }, (_, i) => 0.1 + i * 0.1).map((u) => <Seg key={u} a={facePt(f.left, u, 0.08)} b={facePt(f.left, u, 0.92)} />)}
          <Quad pts={faceQuad(f.left, 0.06, 0.26, 0.14, 0.3)} className="plate" />
          <Seg a={facePt(f.right, 0.5, 0.06)} b={facePt(f.right, 0.5, 0.94)} className="dt dt--strong" />
          {[0.25, 0.75].map((u) => <Seg key={u} a={facePt(f.right, u, 0.1)} b={facePt(f.right, u, 0.9)} />)}
          <Quad pts={faceQuad(f.top, 0.06, 0.94, 0.4, 0.46)} className="dt-fill" />
        </>
      )}
    </Box>
  )
}

function Cpu({ p }: ModelProps) {
  return (
    <>
      {[-0.4, -0.2, 0, 0.2, 0.4].map((t) => (
        <g key={t}>
          <Seg a={p(t, 0.6, 0.07)} b={p(t, 0.78, 0.07)} className="pin" />
          <Seg a={p(0.6, t, 0.07)} b={p(0.78, t, 0.07)} className="pin" />
        </g>
      ))}
      <Box p={p} x0={-0.6} x1={0.6} y0={-0.6} y1={0.6} z0={0} z1={0.14} tone="dark" />
      <Box p={p} x0={-0.34} x1={0.34} y0={-0.34} y1={0.34} z0={0.14} z1={0.28} tone="white">
        {(f) => (
          <>
            <Quad pts={faceQuad(f.top, 0.25, 0.75, 0.25, 0.75)} className="die" />
            <Led at={facePt(f.top, 0.15, 0.85)} tone="g" />
          </>
        )}
      </Box>
    </>
  )
}

function Doc({ p }: ModelProps) {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Box key={i} p={p} x0={-0.46 + i * 0.05} x1={0.46 + i * 0.05} y0={-0.62} y1={0.62} z0={i * 0.07} z1={i * 0.07 + 0.05} tone="white">
          {(f) =>
            i === 2 ? (
              <>
                <Quad pts={faceQuad(f.top, 0.1, 0.9, 0.08, 0.2)} className="hdr" />
                {[0.34, 0.46, 0.58, 0.7, 0.82].map((v, k) => <Seg key={v} a={facePt(f.top, 0.12, v)} b={facePt(f.top, k % 2 ? 0.7 : 0.88, v)} className="code" />)}
              </>
            ) : null
          }
        </Box>
      ))}
    </>
  )
}

function Card({ p }: ModelProps) {
  return (
    <Box p={p} x0={-0.7} x1={0.7} y0={-0.45} y1={0.45} z0={0} z1={0.1}>
      {(f) => (
        <>
          <Quad pts={faceQuad(f.top, 0, 1, 0.18, 0.36)} className="stripe" />
          <Quad pts={faceQuad(f.top, 0.12, 0.3, 0.5, 0.78)} className="gold" />
          <Seg a={facePt(f.top, 0.4, 0.64)} b={facePt(f.top, 0.88, 0.64)} className="code" />
          <Seg a={facePt(f.top, 0.4, 0.78)} b={facePt(f.top, 0.7, 0.78)} className="code" />
        </>
      )}
    </Box>
  )
}

function Globe({ p }: ModelProps) {
  const c = p(0, 0, 0.7)
  return (
    <>
      <Box p={p} x0={-0.4} x1={0.4} y0={-0.4} y1={0.4} z0={0} z1={0.1} tone="white" />
      <Box p={p} x0={-0.08} x1={0.08} y0={-0.08} y1={0.08} z0={0.1} z1={0.34} tone="dark" />
      <g transform={`translate(${c.x} ${c.y})`}><g className="globe">
        <circle className="globe__ball" r="25" />
        <ellipse className="globe__line" rx="9" ry="25" />
        <ellipse className="globe__line" rx="18" ry="25" />
        <ellipse className="globe__line" rx="25" ry="7" />
        <ellipse className="globe__line" rx="21" ry="5" cy="-12" />
        <ellipse className="globe__line" rx="21" ry="5" cy="12" />
        <path className="shine" d="M-16 -12A19 19 0 0 1 -4 -21" />
      </g></g>
    </>
  )
}

function Terminal({ p }: ModelProps) {
  return (
    <>
      <Box p={p} x0={-0.34} x1={0.34} y0={-0.34} y1={0.34} z0={0} z1={0.08} tone="white" />
      <Box p={p} x0={-0.09} x1={0.09} y0={-0.6} y1={0.6} z0={0.08} z1={1.0} tone="dark">
        {(f) => (
          <>
            <Quad pts={faceQuad(f.right, 0.05, 0.95, 0.08, 0.92)} className="screen screen--term" />
            {[0.22, 0.4, 0.58].map((v, i) => <Seg key={v} a={facePt(f.right, 0.12, v)} b={facePt(f.right, 0.35 + i * 0.22, v)} className="code code--g" />)}
            <circle className="cursor cursor--g" cx={facePt(f.right, 0.14, 0.76).x} cy={facePt(f.right, 0.14, 0.76).y} r="2.2" />
          </>
        )}
      </Box>
    </>
  )
}

function Hub({ p }: ModelProps) {
  return (
    <Cyl p={p} r={0.66} z0={0} z1={0.34}>
      {(top, rx, ry) => (
        <>
          <ellipse className="ring" cx={top.x} cy={top.y} rx={rx * 0.78} ry={ry * 0.78} />
          <g className="split" transform={`translate(${top.x} ${top.y})`}>
            <path d="M-14 6L0 -1M0 -1L14 6M0 -1V-9M0 -1L-8 -7M0 -1L8 -7" />
            <path d="M-17 7l5 -1M-17 7l1 -5M17 7l-5 -1M17 7l-1 -5M0 -12l-3 4M0 -12l3 4" />
          </g>
          <Led at={{ x: top.x - rx * 0.62, y: top.y + ry * 0.9 }} tone="g" />
          <Led at={{ x: top.x - rx * 0.4, y: top.y + ry * 0.98 }} tone="a" delay={0.3} />
        </>
      )}
    </Cyl>
  )
}

/** Abstract ideas (a lock, a rocket, a flag...) become a glyph floating over a small pedestal. */
function Glyph({ p, icon }: ModelProps) {
  const top = p(0, 0, 0.98)
  const base = p(0, 0, 0.3)
  return (
    <>
      <Cyl p={p} r={0.46} z0={0} z1={0.3}>
        {(t, rx, ry) => <ellipse className="ring" cx={t.x} cy={t.y} rx={rx * 0.7} ry={ry * 0.7} />}
      </Cyl>
      <ellipse className="drop drop--glyph" cx={base.x} cy={base.y} rx={ELL_X * 0.3} ry={ELL_Y * 0.3} />
      <g transform={`translate(${top.x} ${top.y})`}><g className="glyph">
        <circle className="glyph__disc" r="21" />
        <circle className="glyph__ring" r="21" />
        <g transform="translate(-14 -14) scale(1.17)" className="glyph__icon"><Icon name={icon} size={24} /></g>
      </g></g>
    </>
  )
}

export const MODELS: Record<string, { H: number; Model: (props: ModelProps) => React.JSX.Element }> = {
  server: { H: 1.22, Model: Server },
  cache: { H: 1.1, Model: Db },
  laptop: { H: 1.0, Model: Laptop },
  cloud: { H: 1.15, Model: Cloud },
  router: { H: 1.35, Model: Router },
  users: { H: 0.95, Model: Crowd },
  phone: { H: 1.05, Model: Phone },
  tv: { H: 1.1, Model: Tv },
  camera: { H: 0.62, Model: Camera },
  build: { H: 0.74, Model: Container },
  cpu: { H: 0.3, Model: Cpu },
  doc: { H: 0.3, Model: Doc },
  card: { H: 0.14, Model: Card },
  globe: { H: 1.2, Model: Globe },
  terminal: { H: 1.0, Model: Terminal },
  lb: { H: 0.36, Model: Hub },
}
export const GLYPH = { H: 1.5, Model: Glyph }
