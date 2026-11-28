module.exports = {
  overrides: [
    {
      exclude: /\/node_modules\//,
      presets: ['module:@react-native/babel-preset'],
      plugins: [
        // Nitro V1 specs are decorated `declare class`es. The TypeScript
        // transform drops the declarations; Babel only has to parse them.
        ['@babel/plugin-syntax-decorators', { version: 'legacy' }],
        'babel-plugin-react-compiler',
      ],
    },
    {
      include: /\/node_modules\//,
      presets: ['module:@react-native/babel-preset'],
    },
  ],
};
