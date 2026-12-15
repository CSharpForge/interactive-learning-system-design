import type { SceneState } from '../story/types'
import { ChartScene } from './ChartScene'
import { FleetScene } from './FleetScene'
import { RouteScene } from './RouteScene'
import { SequenceScene } from './SequenceScene'
import { StackScene } from './StackScene'
import { TreeScene } from './TreeScene'

export function Scene({ state }: { state: SceneState }) {
  switch (state.kind) {
    case 'route': return <RouteScene state={state} />
    case 'fleet': return <FleetScene state={state} />
    case 'sequence': return <SequenceScene state={state} />
    case 'stack': return <StackScene state={state} />
    case 'chart': return <ChartScene state={state} />
    case 'tree': return <TreeScene state={state} />
  }
}
