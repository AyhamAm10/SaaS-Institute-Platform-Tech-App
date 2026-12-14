module.exports = ({ config }) => {
  const profile = process.env.EAS_BUILD_PROFILE;
  if (profile && profile !== 'preview') {
    throw new Error('Use the preview build profile for Jeel Al-Salam.');
  }
  return {
    ...config,
    experiments: {
      ...config.experiments,
      ...(process.env.EXPO_PUBLIC_WEB_BASE_URL ? { baseUrl: process.env.EXPO_PUBLIC_WEB_BASE_URL } : {}),
    },
  };
};
