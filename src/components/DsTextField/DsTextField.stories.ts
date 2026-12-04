import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { computed, ref } from 'vue'
import DsTextField from './DsTextField.vue'

type Args = InstanceType<typeof DsTextField>['$props']

// Input purpose follows the `type` control, so no story shows a mismatched autocomplete (WCAG 1.3.5).
const autocompleteFor: Partial<Record<NonNullable<Args['type']>, string>> = {
  email: 'email',
  password: 'current-password',
  tel: 'tel',
  url: 'url',
}

// Local v-model so typing works in the canvas. Native attributes go to the <input>.
const renderWith =
  (attrs: Record<string, unknown> = {}) =>
  (args: Args) => ({
    components: { DsTextField },
    setup: () => ({
      args,
      attrs,
      value: ref(''),
      autocomplete: computed(() => (args.type ? autocompleteFor[args.type] : undefined)),
    }),
    template:
      '<DsTextField v-bind="{ ...args, ...attrs }" v-model="value" :autocomplete="autocomplete" />',
  })

const meta = {
  title: 'Components/DsTextField',
  component: DsTextField,
  args: { label: 'Email', type: 'email' },
  argTypes: {
    type: { control: 'select', options: ['text', 'email', 'password', 'search', 'tel', 'url'] },
  },
  render: renderWith(),
} satisfies Meta<typeof DsTextField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithHint: Story = {
  args: { hint: 'We never share it.' },
}

export const WithError: Story = {
  args: { error: 'Enter a valid email address' },
}

export const WithHintAndError: Story = {
  args: { hint: 'We never share it.', error: 'Enter a valid email address' },
}

export const Required: Story = {
  args: { required: true },
  parameters: {
    docs: {
      description: {
        story:
          'The asterisk is a visual cue only. Forms must explain it, e.g. "* required field" before the first field (RGAA 11.10).',
      },
    },
  },
}

export const RequiredWithError: Story = {
  args: { required: true, error: 'Enter your email address' },
}

// `disabled` is a native attribute, not a prop: it falls through to the <input>.
export const Disabled: Story = {
  render: renderWith({ disabled: true }),
}

export const Password: Story = {
  args: { label: 'Password', type: 'password' },
}
