// Load environment variables from .env
require('dotenv').config();

/** @type {import('@expo/config').ExpoConfig} */
module.exports = {
  expo: {
    name: 'hybrid-mobile',
    slug: 'hybrid-mobile',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    newArchEnabled: true,
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    ios: {
      supportsTablet: true,
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
      edgeToEdgeEnabled: true,
    },
    web: {
      favicon: './assets/favicon.png',
    },
    extra: {
      CIS_API_BASE: process.env.CIS_API_BASE || 'https://cis.kku.ac.th/api/classroom',
      CIS_API_KEY: process.env.CIS_API_KEY || '',
    },
  },
};

