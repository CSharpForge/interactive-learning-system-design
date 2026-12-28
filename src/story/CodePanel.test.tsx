import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import '../i18n'
import { CodePanel } from './CodePanel'

describe('CodePanel', () => {
  afterEach(cleanup)

  it('gives the code listing a role that may carry its name', () => {
    render(<CodePanel lang="YAML" source={'a: 1\nb: 2'} />)
    expect(screen.getByRole('group', { hidden: true, name: 'YAML code for this lesson' }).tagName).toBe('PRE')
  })
})
