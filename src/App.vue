<script setup lang="ts">
import { computed, ref } from 'vue'
import { DsButton, DsTextField } from './index.ts'

const email = ref('')
const submitted = ref(false)
const error = computed(() =>
  submitted.value && !email.value.includes('@') ? 'Enter a valid email address' : undefined,
)
</script>

<template>
  <main class="mx-auto max-w-prose p-8">
    <h1 class="text-3xl font-bold">Vue DS</h1>
    <p class="mt-4">Playground for the design system components in <code>src/components</code>.</p>
    <form class="mt-6 flex flex-col gap-4" novalidate @submit.prevent="submitted = true">
      <DsTextField
        v-model="email"
        label="Email"
        hint="We only use it to reply to you."
        :error="error"
        type="email"
        autocomplete="email"
      />
      <div class="flex gap-4">
        <DsButton type="submit">Send</DsButton>
        <DsButton variant="secondary" @click="((email = ''), (submitted = false))">Reset</DsButton>
      </div>
    </form>
  </main>
</template>
