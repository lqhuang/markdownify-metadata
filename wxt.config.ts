import { defineConfig } from 'wxt'

// See https://wxt.dev/api/config.html
export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-react'],
  // react: {},
  manifest: {
    name: 'markify-metadata',
    action: {},
    permissions: [
      'storage',
      'sidePanel',
      'scripting',
      'tabs',
      'activeTab',
      'clipboardWrite',
    ],
    icons: {
      16: '/favicon-16x16.png',
      32: '/favicon-32x32.png',
      192: '/android-chrome-192x192.png',
      512: '/android-chrome-512x512.png',
    },
    host_permissions: [],
    browser_specific_settings: {
      gecko: {
        data_collection_permissions: {
          required: ['websiteActivity', 'websiteContent'],
        },
      },
    },
    optional_host_permissions: ['https://*/*', 'wss://*/*'],
  },
})
