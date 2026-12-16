export default {
  'Reservas-ETEDAF-API-main/**/*.js': (files) => [
    `./Reservas-ETEDAF-API-main/node_modules/.bin/eslint --config Reservas-ETEDAF-API-main/eslint.config.mjs ${files.map((f) => `"${f}"`).join(' ')}`,
    `prettier --write ${files.map((f) => `"${f}"`).join(' ')}`,
  ],
  'Reservas-ETEDAF-main/src/**/*.{ts,html}': (files) => [
    'npm --prefix Reservas-ETEDAF-main run lint',
    `prettier --write ${files.map((f) => `"${f}"`).join(' ')}`,
  ],
  'Reservas-ETEDAF-main/src/**/*.{scss,json}': (files) => [
    `prettier --write ${files.map((f) => `"${f}"`).join(' ')}`,
  ],
};
