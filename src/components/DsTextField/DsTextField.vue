<script setup lang="ts">
import { computed, useId } from 'vue'

// Native attributes (name, autocomplete, placeholder...) go to the <input>, not the wrapper.
defineOptions({ inheritAttrs: false })

const {
  label,
  hint,
  error,
  required = false,
  type = 'text',
  ariaDescribedby,
} = defineProps<{
  label: string
  hint?: string
  error?: string
  required?: boolean
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url'
  /** Extra description ids from the consumer, merged after the hint and error ids. */
  ariaDescribedby?: string
}>()

const model = defineModel<string>({ default: '' })

const id = useId()
const hintId = `${id}-hint`
const errorId = `${id}-error`
// Declared as a prop (not left in $attrs) so a consumer's `aria-describedby` is merged, not overwritten.
const describedBy = computed(
  () =>
    [hint && hintId, error && errorId, ariaDescribedby?.trim()].filter(Boolean).join(' ') ||
    undefined,
)

const inputBase =
  'min-h-11 rounded-control border-2 px-3 py-2 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
const inputState = computed(() => (error ? 'border-danger' : 'border-field-border'))
</script>

<template>
  <div class="flex flex-col gap-1">
    <label :for="id" class="font-medium">
      {{ label }}
      <!-- Visual cue only: the native `required` attribute exposes the state to assistive tech. -->
      <span v-if="required" aria-hidden="true" class="text-danger">*</span>
    </label>
    <p v-if="hint" :id="hintId" class="text-sm text-muted">{{ hint }}</p>
    <input
      v-bind="$attrs"
      :id="id"
      v-model="model"
      :type="type"
      :required="required"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
      :class="[inputBase, inputState]"
    />
    <p v-if="error" :id="errorId" class="text-sm text-danger">{{ error }}</p>
  </div>
</template>
