module.exports = {
  presets: [
    'module:@react-native/babel-preset',
    'react-native-harness/babel-preset',
  ],
  plugins: [
    '@babel/plugin-transform-class-static-block',
    ['babel-plugin-react-compiler', {}],
    'react-native-worklets/plugin',
  ],
};
