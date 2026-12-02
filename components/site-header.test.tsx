import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SiteHeader } from './site-header'

describe('SiteHeader', () => {
  afterEach(() => vi.unstubAllGlobals())


  it('site-header renders one nav landmark with Books, About, For schools and Contact links', () => {
    render(<SiteHeader />)
    const navs = screen.getAllByRole('navigation')
    expect(navs).toHaveLength(1)
    const nav = within(navs[0])
    expect(nav.getByRole('link', { name: 'Books' })).toHaveAttribute('href', '/catalog')
    expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about')
    expect(nav.getByRole('link', { name: 'For schools' })).toHaveAttribute('href', 'https://econtent.learnngrow.co.in/tg/')
    expect(nav.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact')
  })

  it('menu toggle sets aria-expanded and shows links on small screens', async () => {
    render(<SiteHeader />)
    const toggle = screen.getByRole('button', { name: 'Open menu' })
    const nav = screen.getByRole('navigation')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(nav).toHaveClass('hidden')
    await userEvent.click(toggle)
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
    expect(nav).not.toHaveClass('hidden')
  })

  it('Series menu lists series, shows the hovered series subjects, and links to View all series', async () => {
    const series = [
      { name: 'Kids Magic', slug: 'kids-magic', subjects: [{ name: 'English', slug: 'english' }] },
      { name: 'Dreamscape', slug: 'dreamscape', subjects: [{ name: 'Art and Craft', slug: 'art-and-craft' }] },
    ]
    vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => ({ series }) })))
    render(<SiteHeader />)
    await userEvent.click(await screen.findByRole('button', { name: 'Series' }))
    expect(screen.getByRole('link', { name: /View all series/ })).toHaveAttribute('href', '/catalog')
    await userEvent.hover(screen.getByRole('button', { name: 'Dreamscape' }))
    expect(screen.getAllByRole('link', { name: 'Art and Craft' })[0]).toHaveAttribute('href', '/catalog/dreamscape/art-and-craft')
  })
})
