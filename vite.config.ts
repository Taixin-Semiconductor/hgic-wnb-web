import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite';
import svgLoader from 'vite-svg-loader';
import { viteSingleFile } from 'vite-plugin-singlefile';
import viteCompression from 'vite-plugin-compression';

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
    viteCompression()
    ],
  build: {
    emptyOutDir: true,
    cssMinify: 'lightningcss'
  },
  css: {
    transformer: 'lightningcss'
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
