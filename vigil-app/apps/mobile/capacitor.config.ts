import { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.vigil.app',
  appName: 'Vigil',
  webDir: '../web/.next',
  server: { url: 'http://localhost:3000/worker', cleartext: true },
}

export default config
