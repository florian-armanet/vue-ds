# Vue DS

Mini design system in Vue 3 (brand-agnostic starter). Quality bar: WCAG 2.2 AA / RGAA. Components are prefixed `Ds` (rename in one pass when the brand prefix is known).

## Stack

Vue 3.5 (`<script setup lang="ts">`), TypeScript 6.0, Vite 8, Tailwind CSS v4 (CSS-first: tokens live in `src/styles/tokens.css` under `@theme`, there is no tailwind.config), Vitest 5 + @testing-library/vue + vitest-axe, ESLint 10 flat config (eslint-plugin-vue + vuejs-accessibility), Prettier.

- TypeScript is pinned to 6.0.x: typescript-eslint does not support TS 7 yet. Do not bump it.
- `overrides` for `glob` and `minimatch` in package.json fix audit advisories in test tooling. Do not remove them without checking `npm audit`.

## Commands

- `npm run check`: typecheck (vue-tsc) + lint + tests. Run before every commit.
- `npx vitest run path/to/file.test.ts`: one test file (prefer this while iterating).
- `npm run dev` / `npm run build` / `npm run format`

## Conventions

- One folder per component: `src/components/DsName/{DsName.vue,DsName.test.ts,index.ts}`, exported from `src/index.ts` (public API). See the `component-conventions` skill.
- Props typed with `defineProps<{...}>()`, defaults by destructuring. Content via slots. `v-model` via `defineModel`. Label/description ids via `useId()`.
- Relative imports include the extension (`./DsButton.vue`, `./index.ts`): `verbatimModuleSyntax` is on.
- Style with Tailwind utilities and `@theme` tokens. Never hard-code hex colors in components.
- Native elements first. ARIA only when there is no native equivalent.
- No `any`, no `@ts-ignore`, no `eslint-disable` without a reason in a comment.
- Vitest globals are off: import `describe`, `it`, `expect`, `vi` from `vitest`.

## Accessibility definition of done

1. Role, name and state are exposed (test with `getByRole(..., { name })` / `getByLabelText`).
2. Fully keyboard operable, tested with `userEvent` (Tab, Enter, Space, plus arrows/Escape where the pattern requires).
3. Visible `focus-visible` indicator, 44px minimum target, `motion-reduce:` on transitions.
4. `expect(await axe(container)).toHaveNoViolations()` for each variant and state (`axe` from `src/test/axe.ts`).
5. Color contrast cannot be tested in jsdom: use only token pairs documented in `tokens.css` and say it still needs a browser check.

## Workflow

- Plan first for changes touching several files; do small tasks directly.
- Do not say a task is done without running `npm run check` and showing the output.
- Use the `a11y-reviewer` subagent on the diff before committing.
- Do not add dependencies or edit `package-lock.json` without asking.
- Commit small and often, one task per commit. Never push.
