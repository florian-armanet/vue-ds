---
name: component-conventions
description: Conventions and checklist for creating or modifying a Vue component in this design system (file layout, props/slots/v-model patterns, tokens, accessibility tests). Use when adding a new component.
---

# Adding a component

`DsButton` (props, slot, attribute fallthrough) and `DsTextField` (`defineModel`, `useId`, `inheritAttrs: false`) are the references. Mirror them.

## Files

```
src/components/DsName/
  DsName.vue        # <script setup lang="ts">
  DsName.test.ts    # @testing-library/vue + userEvent + axe
  index.ts          # export { default as DsName } from './DsName.vue'
```

Then export it from `src/index.ts` (the public API).

## Rules

- `<script setup lang="ts">`, props typed with `defineProps<{...}>()` and defaults via destructuring (Vue 3.5). Content goes in slots, not string props, unless it is a plain label.
- Native element first. Check the WAI-ARIA Authoring Practices pattern before inventing keyboard behaviour.
- Ids for label/description links: `useId()`. Form components use `defineModel` for `v-model`.
- Default fallthrough puts attrs on the root element. If the root is a wrapper and the real control is inside, use `defineOptions({ inheritAttrs: false })` and `v-bind="$attrs"` on the control.
- Style with Tailwind utilities and tokens from `src/styles/tokens.css`. Need a new color/size? Add a token and document its measured contrast pair.
- Always: `focus-visible` outline, `motion-reduce:` on transitions, 44px minimum target for interactive controls.

## Test template

```ts
import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from '../../test/axe.ts'
import DsName from './DsName.vue'

describe('DsName', () => {
  it('exposes role and accessible name', () => {
    render(DsName, { slots: { default: 'Label' } })
    expect(screen.getByRole('button', { name: 'Label' })).toBeInTheDocument()
  })

  it('is operable with the keyboard', async () => {
    const user = userEvent.setup()
    // arrange, then: await user.tab() / await user.keyboard('{Enter}')
  })

  it('has no axe violations', async () => {
    const { container } = render(DsName, { slots: { default: 'Label' } })
    expect(await axe(container)).toHaveNoViolations()
  })
})
```

Props go in `props`, native attrs and listeners in `attrs`, v-model updates are read with `emitted()['update:modelValue']`.

## Before saying "done"

1. `npm run check` passes (the Stop hook enforces it).
2. Ask the `a11y-reviewer` subagent to review the diff.
3. Note what could not be verified in jsdom (contrast, screen reader).
