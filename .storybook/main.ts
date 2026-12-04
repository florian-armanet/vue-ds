import type { StorybookConfig } from '@storybook/vue3-vite'

// Storybook reuses the root vite.config.ts, so the Vue and Tailwind plugins apply as in the app.
const config: StorybookConfig = {
  framework: '@storybook/vue3-vite',
  stories: ['../src/**/*.stories.ts'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  core: { disableTelemetry: true },
}

export default config
