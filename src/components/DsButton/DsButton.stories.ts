import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DsButton from './DsButton.vue'

const meta = {
  title: 'Components/DsButton',
  component: DsButton,
  // The default slot is the button's accessible name: keep it non-empty.
  args: { default: 'Send' },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary'] },
    type: { control: 'select', options: ['button', 'submit', 'reset'] },
    default: { control: 'text', description: 'Button label (default slot)' },
  },
} satisfies Meta<typeof DsButton>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Secondary: Story = {
  args: { variant: 'secondary' },
}

export const Submit: Story = {
  args: { type: 'submit' },
}

// `disabled` is a native attribute, not a prop: it falls through to the <button>.
// The slot arg is split off so it is not bound as a stray `default` attribute.
export const Disabled: Story = {
  render: (args) => {
    const { default: label, ...props } = args
    return {
      components: { DsButton },
      setup: () => ({ props, label }),
      template: '<DsButton v-bind="props" disabled>{{ label }}</DsButton>',
    }
  },
}
