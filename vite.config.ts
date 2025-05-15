import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite';
import svgLoader from 'vite-svg-loader';
import { viteSingleFile } from 'vite-plugin-singlefile';
import viteCompression from 'vite-plugin-compression';
import legacy from '@vitejs/plugin-legacy';

const wnbLink = 'http://192.168.123.1';

// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  plugins: [
    vue(),
    VueI18nPlugin({
      fullInstall: false
    }),
    svgLoader(),
    viteSingleFile(),
    viteCompression(),
    legacy({
      targets: ['fully supports es6-module'],
      modernPolyfills: ['es.string.replace-all'],
      polyfills: ['es.string.replace-all'],
      renderLegacyChunks: false
    })
    ],
  build: {
    emptyOutDir: true,
    target: 'es2015'
  },
  server: {
    proxy: {
      '/post.action': {
        target: wnbLink,
        changeOrigin: true
      },
      '/fwupg.data': {
        target: wnbLink,
        changeOrigin: true
      },
      '/auth.action': {
        target: wnbLink,
        changeOrigin: true
      }
    }
  }
});
