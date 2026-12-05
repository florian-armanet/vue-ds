<script setup lang="ts">
import { computed, nextTick, useId, useTemplateRef } from 'vue'

// Native attributes (name, value, disabled, onChange...) go to the <input>, not the wrapper.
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
  /** Mixed state. One-way: the consumer owns it and must recompute it after a change. */
  indeterminate?: boolean
  /** Visually hides the label (sr-only). The accessible name is unchanged. */
  hideLabel?: boolean
  /** Extra description ids from the consumer, merged after the hint and error ids. */
  ariaDescribedby?: string
}>()

defineSlots<{ default(): unknown }>()

const model = defineModel<boolean>({ default: false })

const id = useId()
const hintId = `${id}-hint`
const errorId = `${id}-error`
// Declared as a prop (not left in $attrs) so a consumer's `aria-describedby` is merged, not overwritten.
const describedBy = computed(
  () =>
    [hint && hintId, error && errorId, ariaDescribedby?.trim()].filter(Boolean).join(' ') ||
    undefined,
)

// `indeterminate` has no HTML attribute: `:indeterminate` in the template sets the DOM property
// on mount and whenever the prop changes. But the browser clears it on toggle without the prop
// changing, so Vue would not re-apply it. Re-apply it after the consumer has had a chance to
// recompute it from `update:modelValue`, so the DOM never drifts from the prop.
const control = useTemplateRef<HTMLInputElement>('control')
function syncIndeterminate() {
  if (control.value) control.value.indeterminate = indeterminate
}
function onChange() {
  void nextTick(syncIndeterminate)
}

// The native input is a transparent 44px-wide hit area covering the whole row height; the visible
// box is the sibling <span>, styled from the input state with `peer-*`. The input's own outline is
// dropped only because the same focus indicator is drawn on the visible box.
const inputClass =
  'peer absolute inset-y-0 start-0 m-0 w-11 cursor-pointer appearance-none outline-none ' +
  'disabled:cursor-not-allowed'

const boxBase =
  'pointer-events-none ms-3 mt-3 size-5 shrink-0 rounded-sm border-2 bg-surface ' +
  'transition-colors motion-reduce:transition-none ' +
  'peer-checked:bg-brand peer-indeterminate:bg-brand ' +
  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus ' +
  'peer-disabled:opacity-60 ' +
  // Forced colors: appearance-none removes native rendering, so map the box to system colors.
  'forced-color-adjust-none forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] ' +
  'forced-colors:peer-checked:border-[Highlight] forced-colors:peer-checked:bg-[Highlight] ' +
  'forced-colors:peer-indeterminate:border-[Highlight] forced-colors:peer-indeterminate:bg-[Highlight] ' +
  'forced-colors:peer-disabled:border-[GrayText] forced-colors:peer-disabled:bg-[Canvas] ' +
  // forced-color-adjust-none keeps the outline color as authored: map it, or it may vanish on a dark theme.
  'forced-colors:peer-focus-visible:outline-[Highlight]'
// The error border stays when checked: the invalid state must remain visible.
const boxState = computed(() =>
  error
    ? 'border-danger'
    : 'border-field-border peer-checked:border-brand peer-indeterminate:border-brand',
)

const iconBase =
  'pointer-events-none absolute start-3 top-3 hidden size-5 text-white ' +
  'forced-color-adjust-none forced-colors:text-[HighlightText] peer-disabled:opacity-60'

const labelClass = computed(() =>
  hideLabel
    ? 'sr-only'
    : 'min-h-11 flex-1 cursor-pointer py-2.5 ps-3 leading-6 ' +
      'peer-disabled:cursor-not-allowed peer-disabled:opacity-60',
)
// Hint and error line up with the label text, except when the label is hidden.
const messageIndent = computed(() => (hideLabel ? '' : 'ps-11'))
</script>

<template>
  <!-- Spacing uses mt-1 on children, not gap: the live region below is often empty and must take no space. -->
  <div class="flex flex-col">
    <div class="relative flex min-h-11 min-w-11 items-start">
      <input
        v-bind="$attrs"
        :id="id"
        ref="control"
        v-model="model"
        type="checkbox"
        :indeterminate="indeterminate"
        :required="required"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        :class="inputClass"
        @change="onChange"
      />
      <span aria-hidden="true" :class="[boxBase, boxState]"></span>
      <!-- Check: only when checked and not mixed (the bar wins). -->
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        :class="[iconBase, 'peer-[:checked:not(:indeterminate)]:block']"
      >
        <path d="M5 10.5l3.5 3.5L15 7" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        :class="[iconBase, 'peer-indeterminate:block']"
      >
        <path d="M5.5 10h9" />
      </svg>
      <label :for="id" :class="labelClass">
        <slot />
        <!-- Visual cue only: the native `required` attribute exposes the state to assistive tech. -->
        <span v-if="required" aria-hidden="true" class="text-danger"> *</span>
      </label>
    </div>
    <p v-if="hint" :id="hintId" :class="['mt-1 text-sm text-muted', messageIndent]">{{ hint }}</p>
    <!-- Always rendered: screen readers only announce changes inside a live region that already exists (WCAG 4.1.3). -->
    <div aria-live="polite" aria-atomic="true">
      <p v-if="error" :id="errorId" :class="['mt-1 text-sm text-danger', messageIndent]">
        {{ error }}
      </p>
    </div>
  </div>
</template>
