// webpack.config.ts
import glob from "glob";
import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";
import webpack, { Configuration } from "webpack";

export default (
  _env: Record<string, any>,
  _argv: Record<string, any>
): Configuration => {
  const require = createRequire(import.meta.url);
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  const config: Configuration = {
    entry: glob.sync("./test/**/*.ts", { ignore: ["./test/utils/relay.ts"] }),
    output: {
      filename: "../test/browser/bundle.js",
    },
    target: "web",
    mode: "development",
    devtool: "source-map",
    module: {
      rules: [
        {
          test: /\.ts$/,
          use: "ts-loader",
          exclude: /node_modules/,
        },
      ],
    },
    resolve: {
      extensions: [".ts", ".js", ".json"],
      modules: ["node_modules", path.resolve(__dirname, "../node_modules")],
      fallback: {
        path: require.resolve("path-browserify"),
        crypto: false,
        stream: require.resolve("stream-browserify"),
        process: false,
      },
    },
    plugins: [
      new webpack.ProvidePlugin({
        process: "process/browser",
        Buffer: ["buffer", "Buffer"],
      }),
      new webpack.DefinePlugin({
        "process.env.NODE_DEBUG": JSON.stringify(process.env.NODE_DEBUG),
      }),
    ],
  };

  return config;
};
