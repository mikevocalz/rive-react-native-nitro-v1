const path = require('path');
const pkg = require('../package.json');

// The library is the monorepo root, which yarn does not link into this
// workspace's node_modules, so autolinking is pointed at it explicitly.
module.exports = {
  dependencies: {
    [pkg.name]: {
      root: path.join(__dirname, '..'),
      platforms: {
        ios: {},
        android: {},
      },
    },
  },
};
