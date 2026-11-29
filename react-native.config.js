// The library registers its native view and modules through Nitro, not React
// Native codegen, so it has no codegen component descriptors. Declaring that
// keeps the Android CLI config from globbing every .js/.ts file under the
// package root to look for them; in this repo that walk also follows the
// SwiftPM autolinking symlink (example/ios/build/generated/autolinking/libs/
// RNRive) back to the root and fails with ENAMETOOLONG.
module.exports = {
  dependency: {
    platforms: {
      android: {
        componentDescriptors: [],
      },
    },
  },
};
