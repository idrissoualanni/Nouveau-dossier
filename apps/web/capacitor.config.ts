import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.campusconnect.app',
  appName: 'Campus Connect',
  webDir: 'out',
  bundledWebRuntime: false,
  server: {
    // ⚠️ Remplacez localhost par l'IP de votre machine pour tester sur un vrai téléphone
    url: 'http://localhost:3005',
    cleartext: true
  }
};

export default config;
