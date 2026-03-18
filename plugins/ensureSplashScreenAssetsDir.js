const path = require("path");
const fs = require("fs");
const { withDangerousMod } = require("@expo/config-plugins");
const { IOSConfig } = require("@expo/config-plugins");

/**
 * Cria os diretórios Images.xcassets/SplashScreenLogo.imageset e
 * SplashScreenLegacy.imageset antes do plugin expo-splash-screen escrever
 * as imagens (evita ENOENT no prebuild iOS).
 */
function withEnsureSplashScreenAssetsDir(config) {
  return withDangerousMod(config, [
    "ios",
    async (config) => {
      const projectRoot = config.modRequest.projectRoot;
      const iosSourceRoot = IOSConfig.Paths.getSourceRoot(projectRoot);

      const imagesets = [
        path.join(iosSourceRoot, "Images.xcassets", "SplashScreenLogo.imageset"),
        path.join(iosSourceRoot, "Images.xcassets", "SplashScreenLegacy.imageset"),
      ];

      for (const dir of imagesets) {
        await fs.promises.mkdir(dir, { recursive: true });
      }

      return config;
    },
  ]);
}

module.exports = withEnsureSplashScreenAssetsDir;
