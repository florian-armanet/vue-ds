import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { computed, ref } from 'vue'
import DsCheckbox from './DsCheckbox.vue'

type Args = InstanceType<typeof DsCheckbox>['$props'] & { label?: string }

// Local v-model so clicking works in the canvas. Native attributes go to the <input>.
const renderWith =
  (attrs: Record<string, unknown> = {}, slot = '{{ label }}') =>
  ({ label, modelValue, ...args }: Args) => ({
    components: { DsCheckbox },
    setup: () => ({ args, attrs, label, checked: ref(modelValue ?? false) }),
    template: `<DsCheckbox v-bind="{ ...args, ...attrs }" v-model="checked">${slot}</DsCheckbox>`,
  })

const meta = {
  title: 'Components/DsCheckbox',
  component: DsCheckbox,
  args: { label: 'Accept the terms' },
  render: renderWith(),
} satisfies Meta<Args>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Checked: Story = {
  args: { modelValue: true },
}

export const WithHint: Story = {
  args: { hint: 'Required to create an account.' },
}

export const WithError: Story = {
  args: { error: 'You must accept the terms to continue' },
}

export const Required: Story = {
  args: { required: true },
  parameters: {
    docs: {
      description: {
        story:
          'The asterisk is a visual cue only. Forms must explain it, e.g. "* required field" before the first field (RGAA 11.10). For DS-styled errors, put `novalidate` on the form and pass `error`.',
      },
    },
  },
}

export const RequiredWithError: Story = {
  args: { required: true, error: 'You must accept the terms to continue' },
}

// `disabled` is a native attribute, not a prop: it falls through to the <input>.
export const Disabled: Story = {
  render: renderWith({ disabled: true }),
}

export const DisabledChecked: Story = {
  args: { modelValue: true },
  render: renderWith({ disabled: true }),
}

export const HiddenLabel: Story = {
  args: { hideLabel: true, label: 'Select row 1' },
  parameters: {
    docs: {
      description: {
        story:
          'For dense UIs such as table rows. The label stays available to assistive tech, and the input keeps a 44×44 hit area on its own.',
      },
    },
  },
}

export const LabelWithLink: Story = {
  render: renderWith({}, 'I accept the <a href="#terms" class="underline">terms of use</a>'),
  parameters: {
    docs: {
      description: {
        story: 'Clicking the link follows it and does not toggle the checkbox.',
      },
    },
  },
}

// "Select all": the consumer owns `indeterminate` and recomputes it from the children.
export const Indeterminate: Story = {
  render: () => ({
    components: { DsCheckbox },
    setup() {
      const items = ref([
        { id: 'email', label: 'Email', checked: true },
        { id: 'sms', label: 'SMS', checked: false },
        { id: 'post', label: 'Post', checked: false },
      ])
      const checkedCount = computed(() => items.value.filter((item) => item.checked).length)
      const all = computed(() => checkedCount.value === items.value.length)
      const some = computed(() => checkedCount.value > 0 && !all.value)
      // When mixed, modelValue stays false so a click goes to "all checked".
      const toggleAll = (value: boolean) => {
        for (const item of items.value) item.checked = value
      }
      return { items, all, some, toggleAll }
    },
    template: `
      <div>
        <DsCheckbox :model-value="all" :indeterminate="some" @update:model-value="toggleAll">
          All channels
        </DsCheckbox>
        <ul class="ms-11 list-none p-0">
          <li v-for="item in items" :key="item.id">
            <DsCheckbox v-model="item.checked">{{ item.label }}</DsCheckbox>
          </li>
        </ul>
      </div>
    `,
  }),
  parameters: {
    docs: {
      description: {
        story:
          '`indeterminate` is a one-way prop: recompute it after each change. If you do not, the box stays mixed after a click.',
      },
    },
  },
}
