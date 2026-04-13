import { definePlugin, runWorker } from "@paperclipai/plugin-sdk";
import manifest from "./manifest.js";

const plugin = definePlugin({
  async setup(ctx) {
    ctx.logger.info("Stellar x402 Payment plugin starting via integration package");
  },

  async onHealth() {
    return { status: "ok", message: "Stellar x402 Payment plugin ready" };
  },
});

export default plugin;
runWorker(plugin, import.meta.url);
