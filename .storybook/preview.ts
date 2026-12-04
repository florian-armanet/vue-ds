import type { Preview } from '@storybook/vue3-vite'
import '../src/styles/index.css'

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    // Axe runs in the a11y panel when a story is opened (manual check). `test: 'error'` only makes
    // violations fail if a story test runner is added later (e.g. @storybook/addon-vitest).
    a11y: { test: 'error' },
  },
}

export default preview
