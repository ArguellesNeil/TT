module.exports = {
  content: [
    './index.html',
    './src/**/*.{vue,ts,tsx,js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563eb',
        },
        background: '#f8fafc'
      },
      borderRadius: {
        'xl': '0.75rem'
      }
    }
  },
  plugins: [],
};
