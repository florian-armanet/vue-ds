import { fireEvent, render, screen, waitFor } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { axe } from '../../test/axe.ts'
import DsCheckbox from './DsCheckbox.vue'

const label = 'Accept the terms'
const withLink = 'Accept the <a href="#terms">terms</a>'

describe('DsCheckbox', () => {
  describe('role and name', () => {
    it('takes its accessible name from the default slot', () => {
      render(DsCheckbox, { slots: { default: label } })
      expect(screen.getByRole('checkbox', { name: label })).toBeInstanceOf(HTMLInputElement)
    })

    it('keeps the required asterisk out of the accessible name', () => {
      render(DsCheckbox, { props: { required: true }, slots: { default: label } })

      expect(screen.getByRole('checkbox', { name: label })).toBeInTheDocument()
      expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true')
    })

    it('keeps the accessible name when the label is visually hidden', () => {
      const { container } = render(DsCheckbox, {
        props: { hideLabel: true },
        slots: { default: label },
      })

      expect(screen.getByRole('checkbox', { name: label })).toBeInTheDocument()
      expect(container.querySelector('label')).toHaveClass('sr-only')
    })
  })

  describe('state', () => {
    it('is unchecked by default and checked when modelValue is true', async () => {
      const { rerender } = render(DsCheckbox, { slots: { default: label } })
      const checkbox = screen.getByRole('checkbox', { name: label })

      expect(checkbox).not.toBeChecked()
      expect(checkbox).not.toBePartiallyChecked()

      await rerender({ modelValue: true })
      expect(checkbox).toBeChecked()
    })

    it('exposes the mixed state from the indeterminate prop', () => {
      render(DsCheckbox, { props: { indeterminate: true }, slots: { default: label } })
      expect(screen.getByRole('checkbox', { name: label })).toBePartiallyChecked()
    })

    it('is natively required: invalid while unchecked, valid once checked', async () => {
      const user = userEvent.setup()
      render(DsCheckbox, { props: { required: true }, slots: { default: label } })
      const checkbox = screen.getByRole('checkbox', { name: label })

      expect(checkbox).toBeRequired()
      expect(checkbox).toBeInvalid()

      await user.click(checkbox)
      expect(checkbox).toBeValid()
    })

    it('exposes an error as invalid state and description', () => {
      render(DsCheckbox, { props: { error: 'You must accept' }, slots: { default: label } })
      const checkbox = screen.getByRole('checkbox', { name: label })

      expect(checkbox).toBeInvalid()
      expect(checkbox).toHaveAccessibleDescription('You must accept')
    })

    it('cannot be toggled when disabled through attrs', async () => {
      const user = userEvent.setup()
      const { emitted } = render(DsCheckbox, {
        attrs: { disabled: true },
        slots: { default: label },
      })
      const checkbox = screen.getByRole('checkbox', { name: label })

      expect(checkbox).toBeDisabled()
      await user.click(checkbox)
      await user.click(screen.getByText(label))
      await user.tab()
      expect(checkbox).not.toHaveFocus()
      await user.keyboard(' ')

      expect(checkbox).not.toBeChecked()
      expect(emitted()['update:modelValue']).toBeUndefined()
    })
  })

  describe('keyboard and pointer', () => {
    it('is reached with Tab and toggled with Space', async () => {
      const user = userEvent.setup()
      const { emitted } = render(DsCheckbox, { slots: { default: label } })
      const checkbox = screen.getByRole('checkbox', { name: label })

      await user.tab()
      expect(checkbox).toHaveFocus()

      await user.keyboard(' ')
      await user.keyboard(' ')
      expect(emitted()['update:modelValue']).toEqual([[true], [false]])
    })

    it('does not toggle with Enter', async () => {
      const user = userEvent.setup()
      const { emitted } = render(DsCheckbox, { slots: { default: label } })

      await user.tab()
      await user.keyboard('{Enter}')

      expect(screen.getByRole('checkbox', { name: label })).not.toBeChecked()
      expect(emitted()['update:modelValue']).toBeUndefined()
    })

    it('toggles when the label text is clicked', async () => {
      const user = userEvent.setup()
      const { emitted } = render(DsCheckbox, { slots: { default: label } })

      await user.click(screen.getByText(label))

      expect(screen.getByRole('checkbox', { name: label })).toBeChecked()
      expect(emitted()['update:modelValue']).toEqual([[true]])
    })

    it('lets a link in the label be reached and followed without toggling', async () => {
      const user = userEvent.setup()
      const { emitted } = render(DsCheckbox, { slots: { default: withLink } })
      const checkbox = screen.getByRole('checkbox', { name: label })
      const link = screen.getByRole('link', { name: 'terms' })

      await user.tab()
      expect(checkbox).toHaveFocus()
      await user.tab()
      expect(link).toHaveFocus()

      // fireEvent, not user.click: user-event 14 forwards every click inside a <label> to its
      // control, ignoring the HTML rule that skips interactive descendants. jsdom implements it.
      await fireEvent.click(link)
      await waitFor(() => expect(window.location.hash).toBe('#terms'))
      expect(checkbox).not.toBeChecked()
      expect(emitted()['update:modelValue']).toBeUndefined()
    })
  })

  describe('indeterminate sync', () => {
    it('stays mixed after a click while the prop is unchanged', async () => {
      const user = userEvent.setup()
      const { emitted } = render(DsCheckbox, {
        props: { indeterminate: true },
        slots: { default: label },
      })
      const checkbox = screen.getByRole('checkbox', { name: label })

      await user.click(checkbox)
      await nextTick()

      expect(emitted()['update:modelValue']).toEqual([[true]])
      expect(checkbox).toBePartiallyChecked()
    })

    it('leaves the mixed state when the prop becomes false', async () => {
      const { rerender } = render(DsCheckbox, {
        props: { indeterminate: true },
        slots: { default: label },
      })

      await rerender({ indeterminate: false })
      expect(screen.getByRole('checkbox', { name: label })).not.toBePartiallyChecked()
    })

    it('enters the mixed state when the prop becomes true after mount', async () => {
      const { rerender } = render(DsCheckbox, { slots: { default: label } })
      const checkbox = screen.getByRole('checkbox', { name: label })

      expect(checkbox).not.toBePartiallyChecked()
      await rerender({ indeterminate: true })
      expect(checkbox).toBePartiallyChecked()
    })
  })

  describe('descriptions and live region', () => {
    it('merges hint, error and consumer aria-describedby in that order', async () => {
      const { container } = render({
        components: { DsCheckbox },
        template: `
          <p id="terms-summary">Summary of the terms</p>
          <DsCheckbox hint="Required to continue" error="You must accept" aria-describedby="terms-summary">
            Accept the terms
          </DsCheckbox>
        `,
      })

      expect(screen.getByRole('checkbox', { name: label })).toHaveAccessibleDescription(
        'Required to continue You must accept Summary of the terms',
      )
      expect(await axe(container)).toHaveNoViolations()
    })

    it('has no aria-describedby when there is nothing to describe', () => {
      render(DsCheckbox, { slots: { default: label } })
      expect(screen.getByRole('checkbox', { name: label })).not.toHaveAttribute('aria-describedby')
    })

    it('announces an error through a pre-existing live region', async () => {
      const { container, rerender } = render(DsCheckbox, { slots: { default: label } })
      const region = container.querySelector('[aria-live="polite"]')

      expect(region).toBeInTheDocument()
      expect(region).toBeEmptyDOMElement()

      await rerender({ error: 'You must accept' })
      expect(container.querySelector('[aria-live="polite"]')).toBe(region)
      expect(region).toHaveTextContent('You must accept')

      await rerender({ error: undefined })
      expect(container.querySelector('[aria-live="polite"]')).toBe(region)
      expect(region).toBeEmptyDOMElement()
    })

    it('keeps the error visible when the label is hidden', () => {
      render(DsCheckbox, {
        props: { hideLabel: true, error: 'You must accept' },
        slots: { default: label },
      })
      // jsdom does not apply Tailwind CSS, so check the class rather than computed visibility.
      expect(screen.getByText('You must accept').closest('.sr-only')).toBeNull()
    })
  })

  describe('attribute fallthrough', () => {
    it('forwards name, value and data attributes to the input', () => {
      render(DsCheckbox, {
        attrs: { name: 'terms', value: 'yes', 'data-testid': 'terms-box' },
        slots: { default: label },
      })
      const checkbox = screen.getByRole('checkbox', { name: label })

      expect(checkbox).toHaveAttribute('name', 'terms')
      expect(checkbox).toHaveAttribute('value', 'yes')
      expect(checkbox).toHaveAttribute('data-testid', 'terms-box')
    })

    it('forwards a change listener that receives the native Event', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      render(DsCheckbox, { attrs: { onChange }, slots: { default: label } })

      await user.click(screen.getByRole('checkbox', { name: label }))

      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onChange.mock.calls[0]?.[0]).toBeInstanceOf(Event)
    })
  })

  it.each([
    ['default', {}, {}, label],
    ['checked', { modelValue: true }, {}, label],
    ['mixed', { indeterminate: true }, {}, label],
    ['required', { required: true }, {}, label],
    ['with hint', { hint: 'Required to continue' }, {}, label],
    ['with error', { error: 'You must accept' }, {}, label],
    ['required with error', { required: true, error: 'You must accept' }, {}, label],
    ['checked with error', { modelValue: true, error: 'You must accept' }, {}, label],
    ['disabled', {}, { disabled: true }, label],
    ['mixed and disabled', { indeterminate: true }, { disabled: true }, label],
    ['hidden label with error', { hideLabel: true, error: 'You must accept' }, {}, label],
    ['hidden label', { hideLabel: true }, {}, label],
    ['label with link', {}, {}, withLink],
  ])('has no axe violations (%s)', async (_name, props, attrs, slot) => {
    const { container } = render(DsCheckbox, { props, attrs, slots: { default: slot } })
    expect(await axe(container)).toHaveNoViolations()
  })
})
