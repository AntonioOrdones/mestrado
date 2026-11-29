// PostCSS: mesma configuração do gov.br DS v4 (autoprefixer; cssnano só ao minificar).
module.exports = (ctx) => ({
  plugins: [require('autoprefixer'), ...(ctx.env === 'minify' ? [require('cssnano')({ preset: 'default' })] : [])],
});
