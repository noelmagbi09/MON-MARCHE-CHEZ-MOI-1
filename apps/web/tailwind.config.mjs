import preset from '@lmcm/ui/tailwind-preset';

/** @type {import('tailwindcss').Config} */
export default {
  ...preset,
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
};
