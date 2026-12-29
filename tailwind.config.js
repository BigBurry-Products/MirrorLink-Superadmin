/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#18212b',
        surface: '#202b38',
        raised: '#293747',
        line: '#354457',
        control: '#526276',
        ink: '#f1f5f9',
        muted: '#b4c1d0',
        accent: '#294c68',
        accenthover: '#345978',
        media: '#0d141d',
        danger: '#ffb4ad',
        dangerpanel: '#482522',
        dangerline: '#80534f',
        warning: '#f5d599',
        warningpanel: '#392d1d',
        warningline: '#746040',
        success: '#a6dfbd',
      },
    },
  },
  plugins: [],
}
