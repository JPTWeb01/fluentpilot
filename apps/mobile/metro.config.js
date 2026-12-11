const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// Let Metro see the rest of the npm workspace (packages/shared) and resolve
// dependencies hoisted to the monorepo root.
config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];

// apps/web also depends on react/react-native-adjacent packages, so npm
// workspace hoisting can leave two copies of native modules on disk (one
// hoisted to the root, one pinned locally to the Expo SDK's tested version).
// Force these to always resolve to apps/mobile's own copy, or Metro can bundle
// two live instances of react-native-reanimated's native-paired JS, crashing
// the app on launch (mirrors the moduleNameMapper fix PR9 needed for Jest).
const pinnedToLocal = [
  "react",
  "react-native",
  "react-native-reanimated",
  "react-native-worklets",
];
config.resolver.extraNodeModules = Object.fromEntries(
  pinnedToLocal.map((pkg) => [pkg, path.resolve(projectRoot, "node_modules", pkg)])
);

module.exports = withNativeWind(config, { input: "./global.css" });
