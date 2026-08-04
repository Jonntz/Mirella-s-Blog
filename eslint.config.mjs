import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'

const eslintConfig = defineConfig([
  ...nextVitals,
  {
    rules: {
      // Regra nova do eslint-plugin-react-hooks v7 (via core-web-vitals) é
      // ampla demais: pega os padrões idiomáticos de leitura client-only no
      // mount (evitar mismatch de hidratação em theme-provider/share) e de
      // reset de estado ao abrir modal (search-modal) — não são bugs.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  // Sobrescreve os ignores padrão do eslint-config-next.
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
])

export default eslintConfig
