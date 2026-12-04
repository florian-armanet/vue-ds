import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import { globalIgnores } from 'eslint/config'
import storybook from 'eslint-plugin-storybook'
import pluginVue from 'eslint-plugin-vue'
import vuejsAccessibility from 'eslint-plugin-vuejs-accessibility'

export default defineConfigWithVueTs(
  { name: 'app/files-to-lint', files: ['**/*.{ts,mts,vue}'] },
  // ESLint ignores dot-folders by default: un-ignore .storybook so its config is linted.
  globalIgnores(['dist', 'coverage', 'storybook-static', '!.storybook']),
  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  vuejsAccessibility.configs['flat/recommended'],
  ...storybook.configs['flat/recommended'],
  // Formatting is Prettier's job: turns off every stylistic rule (incl. vue/*) that would conflict.
  eslintConfigPrettier,
  {
    name: 'app/overrides',
    rules: {
      // With TypeScript, an optional prop is `undefined` by default: no need for an explicit default.
      'vue/require-default-prop': 'off',
      // The default requires BOTH label nesting AND for/id. WCAG only needs one of them.
      'vuejs-accessibility/label-has-for': ['error', { required: { some: ['nesting', 'id'] } }],
    },
  },
)
