import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import '../i18n'
import { App } from './App'

describe('App', () => {
  beforeEach(() => {
    window.scrollTo = () => {}
    window.localStorage.clear()
    window.history.replaceState(null, '', '/')
  })
  afterEach(cleanup)

  it('shows the course overview by default', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 2, name: 'How big systems really work' })).toBeTruthy()
  })

  it('shows lesson 1 from the path', () => {
    window.history.replaceState(null, '', '/lessons/1/')
    render(<App />)
    expect(screen.getByRole('heading', { level: 2, name: 'Why systems fall off a cliff' })).toBeTruthy()
  })

  it('filters lessons with the search box', () => {
    render(<App />)
    const box = screen.getByRole('searchbox')
    fireEvent.change(box, { target: { value: 'shard' } })
    const menu = within(screen.getByRole('navigation', { hidden: true }))
    expect(menu.getAllByRole('link', { hidden: true, name: /Sharding: splitting the data/ }).length).toBeGreaterThan(0)
    expect(menu.queryByRole('link', { hidden: true, name: /Queues absorb spikes/ })).toBeNull()
  })

  it('shows the requested lesson from the path', () => {
    window.history.replaceState(null, '', '/lessons/2/')
    render(<App />)
    expect(screen.getByRole('heading', { level: 2, name: 'Scale up or scale out?' })).toBeTruthy()
  })

  it('handles an unknown lesson', () => {
    window.history.replaceState(null, '', '/lessons/99/')
    render(<App />)
    expect(screen.getByText(/doesn't exist/)).toBeTruthy()
  })

  it('links the MIT license, the source code and the privacy policy in the footer', () => {
    render(<App />)
    const footer = within(screen.getByRole('contentinfo'))
    const source = footer.getByRole('link', { name: 'Source code on GitHub' }).getAttribute('href')
    expect(source).toMatch(/^https:\/\/github\.com\/CSharpForge\/interactive-learning-[a-z-]+$/)
    expect(footer.getByRole('link', { name: 'MIT License' }).getAttribute('href')).toBe(`${source}/blob/main/LICENSE`)
    expect(footer.getByRole('link', { name: 'Privacy' }).getAttribute('href')).toBe('https://visualizedalgorithms.org/Privacy')
    const header = within(document.querySelector<HTMLElement>('.topbar')!)
    expect(header.getByRole('link', { name: 'Source code on GitHub' }).getAttribute('href')).toBe(source)
  })
})
