/**
 * Preset Tailwind partagé — identité LE MARCHÉ CHEZ MOI (PRD §5.1).
 * Couleurs dominantes : vert végétal + jaune doré (blé/céréales),
 * avec des tons naturels complémentaires.
 */
/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        brand: {
          green: {
            50: '#f1f8f1',
            100: '#dcefdc',
            200: '#b9deb9',
            300: '#8cc78c',
            400: '#5aa85a',
            500: '#3a7d44',
            600: '#2f6a39',
            700: '#26562f',
            800: '#1f4526',
            900: '#19381f',
          },
          gold: {
            50: '#fdf8ec',
            100: '#f9eccf',
            200: '#f2d99c',
            300: '#ecc066',
            400: '#e7ac41',
            500: '#d9952a',
            600: '#c07e22',
            700: '#9e641d',
            800: '#7d4f1c',
            900: '#68411a',
          },
          sand: {
            50: '#faf7f2',
            100: '#f2ece1',
            200: '#e3d8c3',
            300: '#cdb89a',
            400: '#b89872',
            500: '#a07c54',
            600: '#856545',
            700: '#6a5038',
            800: '#52402d',
            900: '#3f3123',
          },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
};
