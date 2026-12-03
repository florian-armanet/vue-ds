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

  it.each([
    ['default', {}],
    ['with hint', { hint: 'We never share it' }],
    ['with error', { error: 'Enter a valid email' }],
  ])('has no axe violations (%s)', async (_name, extra) => {
    const { container } = render(DsTextField, { props: { label: 'Email', ...extra } })
    expect(await axe(container)).toHaveNoViolations()
  })
})
