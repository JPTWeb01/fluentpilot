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

// apps/web needs a newer React than the Expo SDK pins, so two React copies
// exist on disk (web's is nested under apps/web/node_modules). These packages
// must be singletons in the mobile bundle: two live copies cause "Invalid hook
// call" errors and launch crashes. Unlike `extraNodeModules` (a fallback that
// only applies when normal resolution fails), `resolveRequest` runs for every
// import, so every file — including hoisted deps like expo-router, zustand and
// react-query — gets the exact copy apps/mobile itself resolves.
const singletons = [
  "react",
  "react-dom",
  "react-native",
  "react-native-reanimated",
  "react-native-worklets",
];
const singletonRoots = Object.fromEntries(
  singletons.map((pkg) => [
    pkg,
    path.dirname(require.resolve(`${pkg}/package.json`, { paths: [projectRoot] })),
  ])
);

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const pkg = singletons.find(
    (name) => moduleName === name || moduleName.startsWith(`${name}/`)
  );
  if (pkg) {
    return context.resolveRequest(
      { ...context, originModulePath: path.join(singletonRoots[pkg], "package.json") },
      moduleName,
      platform
    );
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: "./global.css" });
