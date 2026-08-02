import { defineConfig } from 'wxt'

// See https://wxt.dev/api/config.html
export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-react', '@wxt-dev/auto-icons'],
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
    host_permissions: [],
    optional_host_permissions: ['https://*/*', 'wss://*/*'],
  },
})
