import { configureAxe } from 'vitest-axe'

/**
 * axe configured for jsdom. `color-contrast` is disabled because jsdom has no layout/canvas:
 * verify contrast in a real browser (Storybook a11y addon or Playwright + axe).
 */
export const axe = configureAxe({
  rules: { 'color-contrast': { enabled: false } },
})
