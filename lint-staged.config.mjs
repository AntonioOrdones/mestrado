// Verificações rápidas nos arquivos alterados, antes de cada commit (husky).
export default {
  '**/*.{js,mjs,cjs}': ['biome check --write --files-ignore-unknown=true --no-errors-on-unmatched'],
  '**/*.{html,scss,yml,yaml}': ['prettier --write'],
  '**/*.md': ['markdownlint --config .markdownlint.yml --fix'],
  '**/*.{md,js,mjs,cjs,json,yml,yaml,scss,html}': [
    'cspell --config cspell.json --no-progress --show-suggestions --no-must-find-files',
  ],
  'assets/scss/**/*.scss': ['stylelint --fix'],
};
