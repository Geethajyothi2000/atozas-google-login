import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'AtozasGoogleLogin',
      formats: ['es', 'umd'],
      fileName: (format) => `atozas-google-login.${format}.js`,
    },
    rollupOptions: {
      external: ['react', 'react-dom', '@react-oauth/google'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          '@react-oauth/google': 'GoogleOAuth',
        },
      },
    },
  },
});

