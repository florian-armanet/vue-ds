import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from './test/axe.ts'
import App from './App.vue'

describe('App', () => {
  it('renders a main landmark with a level-1 heading', () => {
    render(App)
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Vue DS' })).toBeInTheDocument()
  })

  it('shows an accessible error after an invalid submit, then clears it on reset', async () => {
    const user = userEvent.setup()
    render(App)
    const input = screen.getByLabelText('Email')

    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription(/Enter a valid email address/)

    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(input).toBeValid()
  })

  it('has no axe violations', async () => {
    const { container } = render(App)
    expect(await axe(container)).toHaveNoViolations()
  })
})
