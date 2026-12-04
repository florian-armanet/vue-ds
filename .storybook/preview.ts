import type { Preview } from '@storybook/vue3-vite'
import '../src/styles/index.css'

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    // Report axe violations as failures, not warnings.
    a11y: { test: 'error' },
  },
}

export default preview
