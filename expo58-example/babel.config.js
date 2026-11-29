module.exports = function (api) {
  api.cache(true);
  return {
    // The harness preset is a no-op unless RN_HARNESS is set by the
    // react-native-harness CLI's Metro server.
    presets: ['babel-preset-expo', 'react-native-harness/babel-preset'],
  };
};
