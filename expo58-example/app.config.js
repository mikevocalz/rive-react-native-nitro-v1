module.exports = {
  expo: {
    name: 'expo58-example',
    slug: 'expo58-example',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: 'expo58example',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.rive.expo58-example',
    },
    android: {
      adaptiveIcon: {
        backgroundColor: '#ffffff',
        foregroundImage: './assets/images/android-icon-foreground.png',
        backgroundImage: './assets/images/android-icon-background.png',
        monochromeImage: './assets/images/android-icon-monochrome.png',
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      package: 'com.rive.expo58example',
    },
    web: {
      output: 'static',
      favicon: './assets/images/favicon.png',
    },
    plugins: [
      'expo-router',
      'expo-image',
      'expo-status-bar',
      'expo-web-browser',
      [
        'expo-splash-screen',
        {
          image: './assets/images/splash-icon.png',
          imageWidth: 200,
          resizeMode: 'contain',
          backgroundColor: '#ffffff',
          dark: {
            image: './assets/images/splash-icon-dark.png',
            backgroundColor: '#000000',
          },
        },
      ],
      [
        'expo-asset',
        {
          assets: ['../example/assets/rive/rewards.riv'],
        },
      ],
      [
        'expo-font',
        {
          fonts: ['./assets/kanit_regular.ttf'],
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
      // Nitro V1 modules build through SwiftPM only.
      swiftPackageManager: true,
    },
  },
};
