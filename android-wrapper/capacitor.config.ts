import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.itzkeyde.thedot',
  appName: 'THE DOT Search',
  webDir: 'www',
  server: {
    url: 'https://thedotsearch.vercel.app',
    cleartext: false,
    allowNavigation: ['thedotsearch.vercel.app']
  }
};

export default config;
