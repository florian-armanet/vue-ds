import type { AxeMatchers } from 'vitest-axe/matchers'

declare module 'vitest' {
  // `T` must mirror vitest's own declaration, hence the unused-var exception.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars
  interface Assertion<T = unknown> extends AxeMatchers {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}
