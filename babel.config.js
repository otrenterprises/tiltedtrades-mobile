module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      "nativewind/babel",
      [
        "module-resolver",
        {
          root: ["./"],
          alias: {
            "@": "./src",
            "@/components": "./src/components",
            "@/hooks": "./src/hooks",
            "@/screens": "./src/screens",
            "@/services": "./src/services",
            "@/types": "./src/types",
            "@/utils": "./src/utils",
            "@/config": "./src/config",
          },
        },
      ],
      "react-native-reanimated/plugin",
    ],
  };
};
