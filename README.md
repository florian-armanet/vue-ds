# Vue DS

Starter d'un mini design system Vue 3 accessible (WCAG 2.2 AA / RGAA), prêt à être développé avec Claude Code. Les composants sont préfixés `Ds` : renommez-les d'un coup quand le préfixe de la marque est connu.

## Stack

| Outil        | Version | Note                                                                 |
| ------------ | ------- | -------------------------------------------------------------------- |
| Vue          | 3.5     | `<script setup lang="ts">`, `defineModel`, `useId`                   |
| Vite         | 8.4     | + `@vitejs/plugin-vue` 6, type-check avec `vue-tsc`                  |
| Tailwind CSS | 4.3     | CSS-first : les tokens sont dans `src/styles/tokens.css` (`@theme`)  |
| Vitest       | 5.1     | jsdom, @testing-library/vue, user-event, jest-dom, vitest-axe        |
| ESLint       | 10.16   | eslint-plugin-vue + eslint-plugin-vuejs-accessibility, Prettier      |
| TypeScript   | **6.0** | Volontairement pas 7.x : typescript-eslint ne le supporte pas encore |

Node 22.13+ requis (voir `.nvmrc`). Deux `overrides` (`glob`, `minimatch`) dans `package.json` corrigent des avis de sécurité dans l'outillage de test : `npm audit` retourne 0.

## Démarrage

```bash
npm install
npm run dev        # http://localhost:5173
npm run check      # typecheck + lint + tests
git init -b main && git add -A && git commit -m "chore: initial scaffold"
```

## Contenu

- `src/components/DsButton` : référence pour props, slot et fallthrough des attributs natifs.
- `src/components/DsTextField` : référence pour `defineModel`, `useId`, `inheritAttrs: false`, `aria-describedby` / `aria-invalid`.
- `src/styles/tokens.css` : tokens **placeholder** avec ratios de contraste mesurés. À remplacer par les tokens réels de la marque.
- `src/index.ts` : API publique du design system.
- `src/App.vue` : playground.

## Configuré pour Claude Code

- `CLAUDE.md` : stack, commandes, conventions, définition de « terminé » côté accessibilité.
- `.claude/settings.json` : permissions (npm/git commit autorisés ; `git push`, `.env` et `package-lock.json` interdits) et deux hooks.
- `.claude/hooks/format-and-lint.mjs` : après chaque édition, Prettier puis ESLint ; les erreurs sont renvoyées à Claude.
- `.claude/hooks/stop-gate.mjs` : Claude ne peut pas terminer tant que `npm run check` échoue (si des fichiers source ont changé). Désactivable avec `SKIP_STOP_GATE=1`.
- `.claude/agents/a11y-reviewer.md` : sous-agent de revue accessibilité sur le diff.
- `.claude/skills/component-conventions/SKILL.md` : recette pour créer un composant.

Installez Claude Code ([quickstart](https://code.claude.com/docs/en/quickstart)), lancez `claude` à la racine, acceptez la confiance du dossier, puis vérifiez avec `/hooks`, `/context` et `/agents`.

## Limites connues

- Le contraste des couleurs n'est pas testable dans jsdom : à vérifier dans un vrai navigateur (addon a11y de Storybook ou Playwright + axe).
- Storybook n'est pas installé (premier chantier ci-dessous).
- La CI (`.github/workflows/ci.yml`, GitHub) ne contient que les barrières déterministes. Sur GitLab, reprenez les mêmes commandes dans un `.gitlab-ci.yml`.

## Premiers prompts (le premier en mode plan, `Shift+Tab`)

1. « Ajoute Storybook pour Vue avec l'addon a11y, compatible Vite 8 et Tailwind v4. Demande-moi avant d'ajouter des dépendances. Écris les stories de DsButton et DsTextField. »
2. « Interviewe-moi sur un composant DsCheckbox (état, groupe, erreur) puis écris la spec dans SPEC.md. »
3. « Implémente SPEC.md en suivant la skill component-conventions, puis fais relire le diff par a11y-reviewer. »

Composants à enchaîner : DsCheckbox, DsSelect, DsAlert, DsDialog (basé sur `<dialog>` natif), DsTabs.
