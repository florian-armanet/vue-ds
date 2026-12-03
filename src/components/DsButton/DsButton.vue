<script setup lang="ts">
type Variant = 'primary' | 'secondary'

const { variant = 'primary', type = 'button' } = defineProps<{
  variant?: Variant
  type?: 'button' | 'submit' | 'reset'
}>()

// Native attributes (disabled, aria-*, class, onClick...) fall through to the root <button>.
const base =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-control px-4 py-2 font-medium ' +
  'transition-colors motion-reduce:transition-none ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ' +
  'disabled:cursor-not-allowed disabled:opacity-60'

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-hover',
  secondary: 'border-2 border-brand bg-surface text-brand hover:bg-brand/10',
}
</script>

<template>
  <button :type="type" :class="[base, variants[variant]]">
    <slot />
  </button>
</template>
