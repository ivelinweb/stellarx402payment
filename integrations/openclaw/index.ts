import { createOpenClawPluginEntry } from "stellarx402payment/openclaw";

export default createOpenClawPluginEntry({
  stellar: {
    network: "stellar:testnet",
    maxPricePerRequest: "$1.00",
  },
});
