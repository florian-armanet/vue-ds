import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '../../test/axe.ts'
import DsButton from './DsButton.vue'

const renderButton = (options: Parameters<typeof render<typeof DsButton>>[1] = {}) =>
  render(DsButton, { slots: { default: 'Save' }, ...options })

describe('DsButton', () => {
  it('exposes its slot content as accessible name and defaults to type="button"', () => {
    renderButton()
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button')
  })

  it('calls onClick on click, Enter and Space', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    renderButton({ attrs: { onClick } })

    const button = screen.getByRole('button', { name: 'Save' })
    await user.click(button)
    button.focus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')

    expect(onClick).toHaveBeenCalledTimes(3)
  })

  it('does not fire when disabled', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    renderButton({ attrs: { disabled: true, onClick } })

    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it.each(['primary', 'secondary'] as const)('has no axe violations (%s)', async (variant) => {
    const { container } = renderButton({ props: { variant } })
    expect(await axe(container)).toHaveNoViolations()
  })
})
