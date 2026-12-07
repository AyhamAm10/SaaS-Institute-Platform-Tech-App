module.exports = ({ config }) => {
  config = {
    ...config,
    experiments: {
      ...config.experiments,
      ...(process.env.EXPO_PUBLIC_WEB_BASE_URL ? { baseUrl: process.env.EXPO_PUBLIC_WEB_BASE_URL } : {}),
    },
  };
  if (process.env.APP_VARIANT !== 'institutes') return config;
  const icon = './assets/brand/institute-icon.png';
  return {
    ...config,
    name: 'تطبيق الأساتذة',
    icon,
    android: {
      ...config.android,
      package: 'me.ayhamashram.institute.teacher',
      googleServicesFile: process.env.INSTITUTE_GOOGLE_SERVICES_FILE,
      adaptiveIcon: { backgroundColor: '#103B46', foregroundImage: icon },
    },
    plugins: config.plugins.map((plugin) =>
      Array.isArray(plugin) && plugin[0] === 'expo-splash-screen'
        ? [plugin[0], { ...plugin[1], image: icon, backgroundColor: '#103B46' }]
        : plugin,
    ),
  };
};
