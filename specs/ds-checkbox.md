# DsCheckbox spec

Status: draft, ready for implementation. Quality bar: WCAG 2.2 AA / RGAA (see CLAUDE.md).
References to mirror: `DsTextField` (wrapper + `inheritAttrs: false`, `useId`, hint/error, live region, merged `aria-describedby`) and `DsButton` (native attrs fall through).

## 1. Purpose and scope

A single boolean checkbox with a label, an optional hint, an optional error, and an optional indeterminate (mixed) state, e.g. "I accept the terms" or a "select all" parent.

### Out of scope (v1)

- **Groups**: no fieldset/legend, no array `v-model`, no group-level error. A `DsCheckboxGroup` gets its own spec.
- **Read-only**: native checkboxes ignore `readonly`, and `aria-readonly` is not supported on `role=checkbox`. Use `disabled` or render plain text.
- **Sizes** (sm/md/lg): one size only.
- **Switch / toggle look**: a different pattern (`role="switch"`), separate component.
- **Label before the box**: the box always comes first in reading order. RTL is handled with logical properties only.
- **Card / tile checkboxes**.
- **Custom form values**: no `true-value`/`false-value`, no hidden input for the unchecked state (see 4.4).
- **Automatic error clearing**: the consumer owns `error`.

## 2. API

```ts
defineOptions({ inheritAttrs: false })

const {
  hint,
  error,
  required = false,
  indeterminate = false,
  hideLabel = false,
  ariaDescribedby,
} = defineProps<{
  hint?: string
  /** Announced through a live region: set it on validation events (change, submit), not continuously. */
  error?: string
  /** "Must be checked". Native `required` + aria-hidden asterisk, as in DsTextField. */
  required?: boolean
  /** Mixed state. One-way: the consumer owns it and must recompute it after a change (see 3.3). */
  indeterminate?: boolean
  /** Visually hides the label (sr-only). The accessible name is unchanged. */
  hideLabel?: boolean
  /** Extra description ids from the consumer, merged after the hint and error ids. */
  ariaDescribedby?: string
}>()

const model = defineModel<boolean>({ default: false })
```

| Item              | Kind                          | Notes                                                                                                                |
| ----------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| default slot      | **label content, required**   | Rich content allowed (text, emphasis, links). It is the accessible name.                                             |
| `v-model`         | `boolean`                     | Only declared emit is `update:modelValue`.                                                                           |
| `hint`            | `string`                      | Linked through `aria-describedby`.                                                                                   |
| `error`           | `string`                      | Sets `aria-invalid="true"`, linked through `aria-describedby`, rendered inside an always-present polite live region. |
| `required`        | `boolean`                     | Native `required`; visual `*` with `aria-hidden="true"`.                                                             |
| `indeterminate`   | `boolean`                     | Applied to the DOM property `input.indeterminate` (there is no HTML attribute). One-way.                             |
| `hideLabel`       | `boolean`                     | Label stays in the DOM with `sr-only`.                                                                               |
| `ariaDescribedby` | `string`                      | Declared as a prop so it is merged, not overwritten.                                                                 |
| `$attrs`          | fall through to the `<input>` | `name`, `value`, `disabled`, `form`, `aria-*`, `onChange`, `class` (lands on the input, as in DsTextField). See 4.5. |

### Events

No declared events other than `update:modelValue`. A consumer `@change` / `@focus` / `@blur` goes through `$attrs` onto the `<input>` and receives the native `Event`. No typed `change(checked)` emit: it would shadow the native event.

## 3. Behavior

### 3.1 Toggling

- Click on the box or the label, and `Space` when focused, toggles `modelValue` (native behavior, no custom key handling).
- `Enter` does **not** toggle (native checkbox behavior, matches the APG checkbox pattern). Do not add it.
- Clicking a link inside the label follows the link and does **not** toggle (HTML: label activation is skipped for interactive descendants). Must be tested.

### 3.2 States

| State     | Source                       | Exposed to AT                                                                | Visual                                                                                                                |
| --------- | ---------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| unchecked | `modelValue=false`           | `checked=false`                                                              | `border-field-border` box on `bg-surface`                                                                             |
| checked   | `modelValue=true`            | `checked=true`                                                               | `bg-brand` fill, white check icon                                                                                     |
| mixed     | `indeterminate=true`         | `aria-checked` computed as `mixed` by the browser from `input.indeterminate` | `bg-brand` fill, white horizontal bar (wins over the check)                                                           |
| focused   | keyboard                     | —                                                                            | `focus-visible:outline-2 outline-offset-2 outline-focus` on the box                                                   |
| disabled  | `disabled` attr via `$attrs` | native disabled                                                              | box and label at reduced opacity, `cursor-not-allowed` (exempt from contrast per WCAG 1.4.3/1.4.11, same as DsButton) |
| error     | `error` prop                 | `aria-invalid="true"` + description                                          | `border-danger` on the box; message in `text-danger`                                                                  |
| required  | `required` prop              | native `required`                                                            | `*` in `text-danger`, `aria-hidden`                                                                                   |

Any combination is legal (e.g. checked + error, mixed + disabled). Hover styles are optional and must use existing tokens.

### 3.3 Indeterminate (one-way prop)

Decision: `indeterminate` is a **one-way prop**, not `v-model:indeterminate`.

- A watcher (with `immediate`, on a template ref) sets `input.indeterminate = indeterminate`.
- On user toggle, the browser clears `input.indeterminate` itself. After the `change` event the component **re-applies the prop value on the next tick**, so the DOM never drifts from the prop. If the consumer recomputes `indeterminate` in response to the `update:modelValue`, the new value wins.
- Consequence (documented, accepted): if the consumer does not update `indeterminate`, the box stays visually and semantically mixed after a click, while `modelValue` changed. This is intentional: the consumer is the source of truth for "some children are selected".
- Click from mixed: the native rule applies, `checked` flips from its current value. Documented guidance: when mixed, keep `modelValue=false` so a click goes to checked ("select all").
- `indeterminate` does not affect form submission (native).

### 3.4 Required and validation

- `required` adds native `required`, so constraint validation applies (`valueMissing` while unchecked) and the browser shows its own bubble on submit unless the form has `novalidate`. Documented: consumers who want DS-styled errors use `novalidate` and pass `error`.
- `error` is a pure prop: the component never clears or sets it. Recommended timing: set it on submit or on `change`, not on mount.

### 3.5 Form submission

Native: unchecked submits nothing, checked submits `name=value` (`value` defaults to `on`). `name` and `value` fall through via `$attrs`.

## 4. Structure and accessibility

### 4.1 DOM

```html
<div class="...">
  <!-- wrapper; inheritAttrs: false -->
  <div class="flex items-start ...">
    <!-- row -->
    <input
      type="checkbox"
      id="{id}"
      v-bind="$attrs"
      v-model="model"
      :required
      :aria-invalid
      :aria-describedby
      class="appearance-none ..."
    />
    <!-- check and bar icons: aria-hidden SVG, positioned over the box, shown via peer-checked / peer-indeterminate -->
    <label for="{id}" :class="hideLabel ? 'sr-only' : 'min-h-11 flex-1 ...'">
      <slot />
      <span v-if="required" aria-hidden="true" class="text-danger">*</span>
    </label>
  </div>
  <p v-if="hint" id="{id}-hint" class="text-sm text-muted">{{ hint }}</p>
  <div aria-live="polite" aria-atomic="true">
    <!-- always rendered, takes no space when empty -->
    <p v-if="error" id="{id}-error" class="text-sm text-danger">{{ error }}</p>
  </div>
</div>
```

- Sibling `<label for>`, not a wrapping label: keeps hint/error out of the accessible name and keeps links in the label sane.
- Ids from `useId()`; `aria-describedby` = `[hintId, errorId, ariaDescribedby]` filtered and joined, `undefined` when empty (same computed as DsTextField).
- The live region is always rendered (WCAG 4.1.3) and uses `mt-*` on children, not `gap`, so it takes no space when empty.
- `hideLabel` hides **only the label** (and its asterisk). Hint and error stay visible: an error must be identified in visible text (WCAG 3.3.1).

### 4.2 Role, name, state

- Role: native `checkbox`. No ARIA role, no `aria-checked` set by hand.
- Name: label slot content (asterisk excluded since `aria-hidden`).
- Description: hint, then error, then consumer ids.
- State: checked / unchecked / mixed, required, invalid, disabled, all native or `aria-invalid`.

### 4.3 Keyboard

`Tab` / `Shift+Tab` reach the input (one tab stop; plus any link in the label), `Space` toggles. Nothing else.

### 4.4 Target size and focus

- The row is at least 44px tall (`min-h-11`); the label is `flex-1` so the whole text area is clickable. The visible box is ~20–24px.
- The space between box and label must also be clickable: give the input padding / a pseudo-element hit area, so no dead gap.
- With `hideLabel`, the input gets a 44×44 hit area on its own (padding or `::before`), since the label no longer provides one. Watch overlap in dense tables.
- Focus ring on the box itself (`focus-visible:`), never removed. `transition-colors motion-reduce:transition-none` on the box.

### 4.5 Attribute fallthrough

`inheritAttrs: false`, `v-bind="$attrs"` on the `<input>` (same as DsTextField), so `disabled`, `name`, `value`, `form`, `autofocus`, `aria-label`/`aria-labelledby`, `data-*` and listeners all reach the control. Consumer `aria-describedby` is the declared prop, merged.

### 4.6 Colors and forced colors

Only documented token pairs from `src/styles/tokens.css`:

| Use                   | Pair                    | Ratio                                                                                             |
| --------------------- | ----------------------- | ------------------------------------------------------------------------------------------------- |
| Unchecked box border  | field-border on surface | 4.83:1 (non-text ≥ 3:1)                                                                           |
| Checked / mixed fill  | brand on surface        | needs measuring for non-text; brand is dark blue, expected ≫ 3:1 — **add the pair to tokens.css** |
| Check / bar icon      | white on brand          | 6.70:1                                                                                            |
| Error border and text | danger on surface       | 6.47:1                                                                                            |
| Hint                  | muted on surface        | 7.56:1                                                                                            |
| Focus outline         | focus on surface        | 5.70:1                                                                                            |

No new color tokens expected. If one is needed, add it to `tokens.css` with its measured pair.

Forced colors (Windows High Contrast): `appearance-none` drops the native rendering, so add `forced-colors:` styles: box border in `CanvasText`, checked/mixed fill in `Highlight`, icon in `HighlightText` (or keep the SVG with `currentColor` and ensure it is visible). Cannot be tested in jsdom.

## 5. Test plan (`DsCheckbox.test.ts`)

Role and name

- `getByRole('checkbox', { name: 'Accept the terms' })` from the slot.
- Name excludes the `*` when required.
- `hideLabel`: same accessible name; label has `sr-only`.

State

- Unchecked by default; `modelValue: true` → `toBeChecked()`.
- `indeterminate: true` → `toBePartiallyChecked()`.
- `required` → `toBeRequired()`, invalid while unchecked, valid after a click.
- `error` → `toBeInvalid()`, `toHaveAccessibleDescription`.
- `disabled` via attrs → `toBeDisabled()`, click and Space do nothing, no emit.

Keyboard (userEvent)

- `Tab` focuses the checkbox; `Space` emits `update:modelValue` `[true]`, then `[false]`.
- `Enter` does not emit.
- Click on the label text toggles.
- A link in the label slot: reachable by Tab, clicking it does not emit.

Indeterminate sync

- Click while mixed: emits `[true]`; after `nextTick` the input is still partially checked if the prop did not change.
- Rerender with `indeterminate: false` → no longer partially checked.
- Rerender `false` → `true` → mixed again (watcher, not only mount).

Descriptions and live region (mirror DsTextField)

- Hint + error + consumer `aria-describedby` merged in that order.
- No `aria-describedby` when none.
- Live region exists before the error, same node after rerender, empties when error is removed.
- `hideLabel` + error: error still in the document and visible.

Fallthrough

- `name`, `value`, `data-*`, `@change` (native `Event`) land on the input.

axe (`it.each`): default, checked, mixed, required, hint, error, required + error, disabled, hideLabel, label with link.

## 6. Cannot be verified in jsdom (needs a browser / manual check)

- Contrast of the rendered box and icons, including the brand-on-surface pair to add to `tokens.css`.
- Forced-colors / Windows High Contrast rendering.
- Actual hit area size (44px) and absence of dead zones between box and label.
- Screen reader announcements: "checkbox, mixed", "required", "invalid", error read once via the live region (NVDA + Firefox, VoiceOver + Safari).
- Native validation bubble behavior with `required`.

## 7. Deliverables

- `src/components/DsCheckbox/{DsCheckbox.vue,DsCheckbox.test.ts,index.ts}` + `DsCheckbox.stories.ts` (like DsTextField).
- Export from `src/index.ts`.
- `tokens.css`: document the brand-on-surface non-text ratio.
- `npm run check` green; `a11y-reviewer` run on the diff before commit.
