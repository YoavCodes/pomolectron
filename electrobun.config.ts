import type { ElectrobunConfig } from "electrobun";
import { productName, version } from "./package.json";

export default {
  app: {
    name: productName,
    version,
    identifier: "io.github.amitmerchant1990.pomolectron",
  },
  runtime: { rpcTransport: "native" },
  release: { updateAuthority: "none" },
  build: {
    buildFolder: "desktop-build",
    mainProcess: "bun",
    bun: { entrypoint: "app/main.ts" },
    views: { timer: { entrypoint: "app/scripts/app.ts" } },
    copy: {
      "app/index.html": "views/timer/index.html",
      "app/styles": "views/timer/styles",
      "app/fonts": "views/timer/fonts",
      "app/res/tomato.png": "views/tomato.png",
    },
    mac: { bundleCEF: false, bundleWGPU: false },
    linux: { bundleCEF: false, bundleWGPU: false, icon: "app/res/tomato-big.png" },
    win: { bundleCEF: false, bundleWGPU: false, icon: "app/res/tomato-big.png" },
  },
} satisfies ElectrobunConfig;
