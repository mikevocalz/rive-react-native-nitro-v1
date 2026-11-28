const path = require('path');
const { getDefaultConfig } = require('@react-native/metro-config');
const { withRnHarness } = require('react-native-harness/metro');
const {
  withSingleReactNative,
  withBlockedSiblingDeps,
} = require('./metro.helpers');

const root = path.resolve(__dirname, '..');
const pkg = require('../package.json');

const config = getDefaultConfig(__dirname);
config.watchFolders = [root];
config.resolver.assetExts = [...config.resolver.assetExts, 'riv'];
config.transformer.unstable_allowRequireContext = true;
// The library is consumed through its tsc-built `lib/` (package.json `main`),
// so Babel never parses the decorated Nitro V1 specs in `src/specs`.
// `#nitro/*` subpath imports in lib resolve through the library's
// package.json `imports` map.
config.resolver.unstable_enablePackageExports = true;
// Yarn does not link the root workspace into this one's node_modules.
config.resolver.extraNodeModules = { [pkg.name]: root };

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
module.exports = withRnHarness(
  withSingleReactNative(
    withBlockedSiblingDeps(
      config,
      __dirname,
      path.resolve(root, 'expo58-example')
    ),
    __dirname
  )
);
