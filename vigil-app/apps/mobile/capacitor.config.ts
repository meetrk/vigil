import { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.vigil.app',
  appName: 'Vigil',
  webDir: '../web/.next',
  server: {
    url: 'https://plantosis.vercel.app/worker',
  },
  ios: {
    contentInset: 'always',
  },
}

export default config
