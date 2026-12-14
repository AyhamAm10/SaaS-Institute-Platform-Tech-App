module.exports = ({ config }) => {
  const profile = process.env.EAS_BUILD_PROFILE;
  if (profile && profile !== 'institutes') {
    throw new Error('Use the institutes build profile for the general app.');
  }
  const icon = './assets/brand/institute-icon.png';
  return {
    ...config,
    experiments: {
      ...config.experiments,
      ...(process.env.EXPO_PUBLIC_WEB_BASE_URL ? { baseUrl: process.env.EXPO_PUBLIC_WEB_BASE_URL } : {}),
    },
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
