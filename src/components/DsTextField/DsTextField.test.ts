import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from '../../test/axe.ts'
import DsTextField from './DsTextField.vue'

describe('DsTextField', () => {
  it('associates the label with the input', () => {
    render(DsTextField, { props: { label: 'Email' } })
    expect(screen.getByLabelText('Email')).toBeInstanceOf(HTMLInputElement)
  })

  it('links hint and error to the input through aria-describedby', () => {
    render(DsTextField, {
      props: { label: 'Email', hint: 'We never share it', error: 'Enter a valid email' },
    })
    const input = screen.getByLabelText('Email')

    expect(input).toHaveAccessibleDescription('We never share it Enter a valid email')
    expect(input).toBeInvalid()
  })

  it('is valid and has no description by default', () => {
    render(DsTextField, { props: { label: 'Email' } })
    const input = screen.getByLabelText('Email')

    expect(input).toBeValid()
    expect(input).not.toHaveAttribute('aria-describedby')
  })

  it('forwards native attributes to the input and emits v-model updates', async () => {
    const user = userEvent.setup()
    const { emitted } = render(DsTextField, {
      props: { label: 'Email' },
      attrs: { placeholder: 'you@example.com', autocomplete: 'email' },
    })
    const input = screen.getByLabelText('Email')

    expect(input).toHaveAttribute('placeholder', 'you@example.com')
    expect(input).toHaveAttribute('autocomplete', 'email')

    await user.type(input, 'ab')
    expect(emitted()['update:modelValue']).toEqual([['a'], ['ab']])
  })

  it('keeps a consumer aria-describedby, after the hint and error', async () => {
    const { container } = render({
      components: { DsTextField },
      template: `
        <p id="rules">At least 8 characters</p>
        <DsTextField label="Password" hint="Use a passphrase" error="Too short" aria-describedby="rules" />
      `,
    })
    const input = screen.getByRole('textbox', { name: 'Password' })

    expect(input).toHaveAccessibleDescription('Use a passphrase Too short At least 8 characters')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('uses a consumer aria-describedby alone when there is no hint or error', () => {
    render(DsTextField, {
      props: { label: 'Email' },
      attrs: { 'aria-describedby': 'external' },
    })
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'aria-describedby',
      'external',
    )
  })

  it('announces an error that appears later through a pre-existing live region', async () => {
    const { container, rerender } = render(DsTextField, { props: { label: 'Email' } })
    const region = container.querySelector('[aria-live="polite"]')

    expect(region).toBeInTheDocument()
    expect(region).toBeEmptyDOMElement()
    expect(await axe(container)).toHaveNoViolations()

    await rerender({ label: 'Email', error: 'Enter a valid email' })

    // Same node as before: the region was not re-created along with its content.
    expect(container.querySelector('[aria-live="polite"]')).toBe(region)
    expect(region).toHaveTextContent('Enter a valid email')
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAccessibleDescription(
      'Enter a valid email',
    )
    expect(await axe(container)).toHaveNoViolations()

    await rerender({ label: 'Email', error: undefined })

    expect(container.querySelector('[aria-live="polite"]')).toBe(region)
    expect(region).toBeEmptyDOMElement()
    expect(screen.getByRole('textbox', { name: 'Email' })).not.toHaveAttribute('aria-describedby')
  })

  it('is not required by default', () => {
    render(DsTextField, { props: { label: 'Email' } })
    expect(screen.getByRole('textbox', { name: 'Email' })).not.toBeRequired()
  })

  it('marks a required field visibly and natively, without polluting its name', () => {
    render(DsTextField, { props: { label: 'Email', required: true } })
    const input = screen.getByRole('textbox', { name: 'Email' })

    expect(input).toBeRequired()
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true')
  })

  it('keeps name and description when a required field has an error', () => {
    render(DsTextField, {
      props: { label: 'Email', required: true, error: 'Enter a valid email' },
    })
    const input = screen.getByRole('textbox', { name: 'Email' })

    expect(input).toBeRequired()
    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription('Enter a valid email')
  })

  it('reaches a required field with Tab and validates it as the user types', async () => {
    const user = userEvent.setup()
    render(DsTextField, { props: { label: 'Email', required: true } })
    const input = screen.getByRole('textbox', { name: 'Email' })

    await user.tab()
    expect(input).toHaveFocus()
    expect(input).toBeInvalid()

    await user.keyboard('a')
    expect(input).toBeValid()
  })

  it.each([
    ['default', {}],
    ['required', { required: true }],
    ['required with error', { required: true, error: 'Enter a valid email' }],
    ['with hint', { hint: 'We never share it' }],
    ['with error', { error: 'Enter a valid email' }],
  ])('has no axe violations (%s)', async (_name, extra) => {
    const { container } = render(DsTextField, { props: { label: 'Email', ...extra } })
    expect(await axe(container)).toHaveNoViolations()
  })
})
