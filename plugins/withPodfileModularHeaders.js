const fs = require("fs");
const path = require("path");
const { withDangerousMod } = require("@expo/config-plugins");

/**
 * Adiciona use_modular_headers! ao Podfile para que o Firebase (FirebaseCoreInternal -> GoogleUtilities)
 * funcione com static libraries. Requerido no iOS quando se usa @react-native-firebase.
 */
function withPodfileModularHeaders(config) {
  return withDangerousMod(config, [
    "ios",
    async (config) => {
      const podfilePath = path.join(
        config.modRequest.platformProjectRoot,
        "Podfile"
      );
      let contents = await fs.promises.readFile(podfilePath, "utf8");

      if (contents.includes("use_modular_headers!")) {
        return config;
      }

      // Inserir use_modular_headers! após prepare_react_native_project!
      contents = contents.replace(
        /prepare_react_native_project!\n\n(target ')/,
        "prepare_react_native_project!\n\nuse_modular_headers!\n\n$1"
      );

      await fs.promises.writeFile(podfilePath, contents);
      return config;
    },
  ]);
}

module.exports = withPodfileModularHeaders;
