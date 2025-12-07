import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: 'dist',
  },
  define: {
    // CRITICAL FIX: 
    // We must provide a fallback value ("") if process.env.API_KEY is undefined.
    // Otherwise, Vite ignores the replacement, leaving "process.env" in the browser code.
    // Browsers do not have "process", so this causes a "ReferenceError" crash (Black Screen).
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY || ""),
  },
});