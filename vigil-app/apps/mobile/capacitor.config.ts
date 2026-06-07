import { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.vigil.app',
  appName: 'Vigil',
  webDir: '../web/.next',
  // During development, load from the Next.js dev server.
  // iOS simulator shares the Mac's network so localhost works.
  // For Android emulator, use 10.0.2.2 instead of localhost.
  server: {
    url: 'http://localhost:3000/worker',
    cleartext: true,
    androidScheme: 'http',
  },
  ios: {
    contentInset: 'always',
  },
}

export default config
