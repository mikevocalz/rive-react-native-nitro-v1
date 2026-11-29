// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');
const { withSingleReactNative } = require('../example/metro.helpers');

const root = path.resolve(__dirname, '..');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);
config.watchFolders = [root];
config.resolver.nodeModulesPaths = [path.join(__dirname, 'node_modules')];
config.resolver.assetExts = [...config.resolver.assetExts, 'riv'];
// Shared example assets live outside this project root (../example/assets).
// Classic `/assets/../…` URLs lose the `..` to URL normalization in Metro's
// server, so serve out-of-root assets via the unstable_path query form.
config.transformer.publicPath = '/assets/?unstable_path=.';

// The library is consumed through its tsc-built `lib/` (package.json `main`),
// so Babel never parses the decorated Nitro V1 specs in `src/specs`.
// `#nitro/*` subpath imports in lib resolve through the library's
// package.json `imports` map.
config.resolver.unstable_enablePackageExports = true;

/**
 * Resolves @example/* path aliases to the example/src/* directory.
 * Metro doesn't natively understand TypeScript path mappings, so this
 * teaches Metro where to find files imported with the @example/* alias.
 */
function resolveExampleAlias(context, moduleName) {
  if (!moduleName.startsWith('@example/')) return null;
  const targetPath = path.join(
    root,
    'example',
    'src',
    moduleName.replace('@example/', '')
  );
  for (const ext of ['.tsx', '.ts', '.js', '.jsx']) {
    const fullPath = targetPath.endsWith(ext) ? targetPath : targetPath + ext;
    if (context.doesFileExist(fullPath)) {
      return { type: 'sourceFile', filePath: fullPath };
    }
  }
  return null;
}

// Packages imported by the shared example/ files resolve from this app's
// node_modules, so the bundle has one copy of each native module. Relative
// and absolute paths (`../assets/rive/x.riv`) keep their real origin:
// re-anchoring them would look for the file inside this app.
const anchor = path.join(__dirname, 'node_modules', '_module_anchor');
const exampleDir = path.join(root, 'example') + path.sep;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const alias = resolveExampleAlias(context, moduleName);
  if (alias) return alias;
  const isPath = moduleName.startsWith('.') || path.isAbsolute(moduleName);
  const fromExample =
    !isPath &&
    context.originModulePath &&
    context.originModulePath.startsWith(exampleDir) &&
    !context.originModulePath.includes('node_modules');
  return context.resolveRequest(
    fromExample ? { ...context, originModulePath: anchor } : context,
    moduleName,
    platform
  );
};

module.exports = withSingleReactNative(config, __dirname);
