/** Shared types for story-driven lessons: data in, isometric scene out. */
export type Status = 'idle' | 'running' | 'ok' | 'fail' | 'skipped'
export type Tag = 'trigger' | 'build' | 'test' | 'deploy' | 'problem' | 'idea' | 'result'
export type Hue = 'violet' | 'butter' | 'sky' | 'peach' | 'mint'
export type Unit = 'count' | 's' | 'ms' | 'min' | 'h' | 'pct' | 'x' | 'B' | 'rps'

/** Text params: a value like "t:nodes.test" is translated before interpolation. */
export type TextParams = Record<string, string | number>
export interface Chip { key: string; params?: TextParams }

export interface Metric { id: string; n: number | null; unit: Unit; state: Status }

/** A small live gauge (0-100+) shown above a node, e.g. CPU load. */
export interface NodeExtras { gauge?: number; note?: Chip }
export interface RouteNode extends NodeExtras { id: string; icon: string; hue: Hue; status: Status; chip?: Chip; labelKey?: string }
export interface RouteState { kind: 'route'; nodes: RouteNode[]; at: number; commit: string }

export interface FleetServer extends NodeExtras { id: string; icon?: string; hue: Hue; status: Status; chip?: Chip; stack?: number; traffic: number; labelKey?: string }
export interface FleetState {
  kind: 'fleet'
  lb: NodeExtras & { id: string; icon: string; hue: Hue; status: Status; chip?: Chip; labelKey?: string; stack?: number }
  servers: FleetServer[]
}
/** Two or three machines side by side with messages flowing between their vertical lifelines. */
export interface SeqActor extends NodeExtras { id: string; icon: string; hue: Hue; status: Status; chip?: Chip; labelKey?: string }
export interface SeqMessage {
  /** Index of the sending and receiving actor. */
  from: number
  to: number
  /** Literal protocol token shown on the arrow, e.g. "SYN". */
  label: string
  /** ok = normal, lost = dropped on the way, warn = something went wrong. */
  kind: 'ok' | 'lost' | 'warn'
}
export interface SequenceState {
  kind: 'sequence'
  actors: SeqActor[]
  messages: SeqMessage[]
  /** Rows to reserve, so the drawing keeps one height for the whole story. */
  rows: number
}

/** A stack of slabs, one per protocol layer; layers not added yet are drawn as outlines. */
export interface StackLayer { id: string; hue: Hue; status: Status; chip?: Chip; labelKey?: string }
export interface StackState { kind: 'stack'; layers: StackLayer[] }

/** Latency against load: a curve that bends upward near capacity, with a marker at the current load. */
export interface ChartState {
  kind: 'chart'
  /** Utilization of capacity: 0.5 = half full, 1 = at capacity. */
  load: number
  chip?: Chip
}

/** A tree drawn as an outline: one node per row, indented under its parent, names to the right. */
export interface TreeNode { id: string; parent: string | null; icon: string; hue: Hue; status: Status; chip?: Chip; labelKey?: string }
export interface TreeState {
  kind: 'tree'
  /** Nodes in display order (each parent before its children). */
  nodes: TreeNode[]
}

export type SceneState = RouteState | FleetState | SequenceState | StackState | ChartState | TreeState

export interface Step {
  /** Unique within a story (React key). */
  key: string
  /** i18n key under the lesson's text base. Defaults to `key`. */
  text?: string
  tag: Tag
  scene: SceneState
  metrics: Metric[]
  params?: TextParams
  /** 1-based lines of the lesson's code listing that this step is about. */
  lines?: number[]
}

export type ParamValue = string | number | boolean
export type Params = Record<string, ParamValue>

export type Control =
  | { id: string; kind: 'select'; options: string[] }
  | { id: string; kind: 'toggle' }
  | { id: string; kind: 'slider'; min: number; max: number; step: number; unit: Unit }

export interface Lesson {
  id: string
  minutes: number
  /** i18n path holding `<text>.{short,title,body,changed}`. Defaults to `lessons.<id>.steps`. */
  textBase?: string
  controls: Control[]
  defaults: Params
  story: (p: Params) => Step[]
  /** Optional code listing shown under the step text; its highlighted lines follow `Step.lines`. */
  code?: { lang: string; source: (p: Params) => string }
}

export interface Chapter { id: string; lessons: Lesson[] }
