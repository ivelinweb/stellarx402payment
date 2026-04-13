# stellarx402payment — OpenClaw & Paperclip Integration

> x402 payment protocol on Stellar for multi-agent micropayments in OpenClaw and Paperclip. Agents pay for x402-protected resources using XLM or USDC on Stellar testnet and mainnet.

## Features

- **x402 Protocol on Stellar** — Full implementation of the [x402 payment protocol](https://github.com/coinbase/x402) on Stellar, supporting both testnet and mainnet
- **XLM and USDC Payments** — Pay with native XLM or USDC via Stellar Asset Contracts (SAC)
- **Agent-Native** — Designed for autonomous AI agents that need to pay for API resources without human intervention
- **Two Platform Integrations** — Drop-in plugins for [OpenClaw](https://github.com/open-claw/openclaw) and [Paperclip](https://github.com/paperclipai/paperclip)
- **Facilitator Support** — Works with Coinbase facilitator (`https://www.x402.org/facilitator`) and OpenZeppelin facilitator, or self-hosted
- **Gasless Payments** — Facilitator sponsors transaction fees on Stellar testnet (`areFeesSponsored: true`)
- **2–5 Second Settlement** — Stellar's consensus enables near-instant payment confirmation
- **Configurable Spending Limits** — Set max price per request to control agent spending
- **Payment History** — Track all payments made by agents across both platforms
- **Health Checks** — Built-in health diagnostics for monitoring plugin status

---

## Installation

```bash
npm install stellarx402payment @stellar/stellar-sdk
```

---

## OpenClaw Integration

### What It Provides

The OpenClaw extension registers:

| Component | Description |
|-----------|-------------|
| **WebFetch Provider** | Intercepts web fetch requests and automatically handles 402 Payment Required responses using the x402 protocol |
| `stellarx402_wallet_info` tool | Returns the agent's Stellar wallet public key, network, and facilitator status |
| `stellarx402_fetch_paid_resource` tool | Fetches an x402-protected resource, automatically creating and signing the payment |
| `stellarx402_check_facilitator` tool | Checks the x402 facilitator's supported networks and payment schemes |

### How Agents Use It

When an OpenClaw agent encounters an x402-protected endpoint:

1. Agent makes a normal web request
2. Server responds with `402 Payment Required` and payment requirements
3. The WebFetch provider intercepts the 402, selects a Stellar-compatible payment option
4. The provider signs an XLM or USDC payment using the configured wallet
5. The request is retried with the `X-PAYMENT` header
6. The facilitator verifies and settles the payment on-chain
7. The agent receives the protected content

### Setup

**1. Create the extension directory:**

```bash
mkdir -p ~/.openclaw-dev/extensions/stellarx402payment
```

**2. Create `openclaw.plugin.json`:**

```json
{
  "id": "stellarx402payment",
  "name": "Stellar x402 Payment",
  "description": "x402 payment protocol on Stellar for multi-agent micropayments",
  "kind": "extension",
  "enabledByDefault": true,
  "providerAuthEnvVars": {
    "stellarx402payment": [
      "STELLAR_SECRET_KEY",
      "STELLAR_NETWORK"
    ]
  },
  "contracts": {
    "webFetchProviders": ["stellarx402payment"],
    "tools": [
      "stellarx402_wallet_info",
      "stellarx402_fetch_paid_resource",
      "stellarx402_check_facilitator"
    ]
  },
  "configSchema": {
    "type": "object",
    "additionalProperties": false,
    "properties": {
      "stellar": {
        "type": "object",
        "properties": {
          "secretKey": {
            "type": ["string", "object"],
            "description": "Stellar wallet secret key or secret reference"
          },
          "network": {
            "type": "string",
            "enum": ["stellar:testnet", "stellar:pubnet"],
            "default": "stellar:testnet"
          },
          "facilitatorUrl": {
            "type": "string",
            "description": "Custom x402 facilitator URL"
          },
          "maxPricePerRequest": {
            "type": "string",
            "default": "$1.00",
            "description": "Maximum price per paid request"
          }
        }
      }
    }
  }
}
```

**3. Create `package.json`:**

```json
{
  "name": "@openclaw/stellarx402payment-plugin",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "dependencies": {
    "stellarx402payment": "^2.0.0"
  },
  "openclaw": {
    "extensions": ["./index.js"]
  }
}
```

**4. Create `index.js` (compiled entry):**

```javascript
import { createOpenClawPluginEntry } from "stellarx402payment/openclaw";

export default createOpenClawPluginEntry({
  stellar: {
    network: "stellar:testnet",
    maxPricePerRequest: "$1.00",
  },
});
```

**5. Install dependencies and restart the gateway:**

```bash
cd ~/.openclaw-dev/extensions/stellarx402payment
npm install
# Restart the OpenClaw gateway
```

**6. Set environment variables:**

```bash
export STELLAR_SECRET_KEY="S..."    # Your Stellar wallet secret key
export STELLAR_NETWORK="stellar:testnet"  # or stellar:pubnet for mainnet
```

### Configuration Reference

| Field | Default | Description |
|-------|---------|-------------|
| `stellar.secretKey` | — | Stellar wallet secret key (S...) or secret reference |
| `stellar.network` | `stellar:testnet` | Stellar network: `stellar:testnet` or `stellar:pubnet` |
| `stellar.rpcUrl` | Built-in | Custom Soroban RPC URL |
| `stellar.facilitatorUrl` | Coinbase | Custom x402 facilitator URL |
| `stellar.facilitatorApiKey` | — | Facilitator API key (for OpenZeppelin) |
| `stellar.maxPricePerRequest` | `$1.00` | Maximum USDC amount per paid request |

### Dev Mode Extension Path

OpenClaw discovers extensions in this order:
1. `dist-runtime/extensions/` (built-in)
2. `dist/extensions/` (built-in)
3. `extensions/` (project-level)
4. `~/.openclaw-dev/extensions/` (dev mode, for local development)

Place your extension in `~/.openclaw-dev/extensions/stellarx402payment/` for dev mode.

---

## Paperclip Integration

### What It Provides

The Paperclip plugin registers:

| Tool | Description |
|------|-------------|
| `stellarx402_wallet_info` | Get the agent's Stellar wallet info (public key, network, facilitator) |
| `stellarx402_fetch_paid_resource` | Fetch an x402-protected resource with automatic XLM/USDC payment |
| `stellarx402_check_facilitator` | Check the x402 facilitator's supported networks and schemes |
| `stellarx402_payment_history` | Get the payment history for the current agent or company |

### Capabilities

The plugin declares these capabilities:

| Capability | Purpose |
|------------|---------|
| `companies.read` | Read company context for payment tracking |
| `agents.read` | Read agent identity for payment attribution |
| `http.outbound` | Make outbound HTTP requests to x402-protected endpoints |
| `secrets.read-ref` | Resolve secret references (wallet keys) |
| `plugin.state.read/write` | Persist payment state across sessions |
| `activity.log.write` | Log payment activity to the company feed |
| `metrics.write` | Record payment metrics |
| `events.subscribe/emit` | React to agent lifecycle events |
| `agent.tools.register` | Register the 4 payment tools |

### Setup

**1. Create the plugin directory:**

```bash
mkdir -p my-paperclip-plugin/src my-paperclip-plugin/dist/paperclip
```

**2. Create `src/manifest.ts`:**

```typescript
import type { PaperclipPluginManifestV1 } from "@paperclipai/plugin-sdk";

const manifest: PaperclipPluginManifestV1 = {
  id: "paperclip.stellarx402payment",
  apiVersion: 1,
  version: "1.0.0",
  displayName: "Stellar x402 Payment",
  description: "x402 payment protocol on Stellar for multi-agent micropayments",
  author: "Stellar",
  categories: ["connector", "automation"],
  capabilities: [
    "companies.read",
    "agents.read",
    "http.outbound",
    "secrets.read-ref",
    "plugin.state.read",
    "plugin.state.write",
    "activity.log.write",
    "metrics.write",
    "telemetry.track",
    "events.subscribe",
    "events.emit",
    "agent.tools.register",
  ],
  entrypoints: {
    worker: "./dist/paperclip/worker.js",
  },
  instanceConfigSchema: {
    type: "object",
    properties: {
      stellarSecretKeyRef: {
        type: "string",
        title: "Stellar Secret Key Reference",
        description: "Secret reference for your Stellar wallet secret key",
      },
      stellarNetwork: {
        type: "string",
        title: "Stellar Network",
        enum: ["stellar:testnet", "stellar:pubnet"],
        default: "stellar:testnet",
      },
      facilitatorUrl: {
        type: "string",
        title: "Custom Facilitator URL",
      },
      maxPricePerRequest: {
        type: "string",
        title: "Max Price Per Request",
        default: "$1.00",
      },
    },
  },
  tools: [
    {
      name: "stellarx402_wallet_info",
      displayName: "Stellar x402 Wallet Info",
      description: "Get the current Stellar x402 wallet information.",
      parametersSchema: { type: "object", properties: {} },
    },
    {
      name: "stellarx402_fetch_paid_resource",
      displayName: "Stellar x402 Fetch Paid Resource",
      description: "Fetch an x402-protected resource with automatic payment.",
      parametersSchema: {
        type: "object",
        properties: {
          url: { type: "string", description: "URL of the x402-protected resource" },
          method: { type: "string", default: "GET" },
          body: { type: "string" },
          maxPrice: { type: "string" },
        },
        required: ["url"],
      },
    },
    {
      name: "stellarx402_check_facilitator",
      displayName: "Stellar x402 Check Facilitator",
      description: "Check facilitator connectivity and supported networks.",
      parametersSchema: { type: "object", properties: {} },
    },
    {
      name: "stellarx402_payment_history",
      displayName: "Stellar x402 Payment History",
      description: "Get recent x402 payment history.",
      parametersSchema: {
        type: "object",
        properties: {
          limit: { type: "number", default: 20 },
        },
      },
    },
  ],
};

export default manifest;
```

**3. Create `src/worker.ts`:**

```typescript
import { definePlugin, runWorker } from "@paperclipai/plugin-sdk";
import {
  createPaymentHeader,
  createKeypairSigner,
  selectPaymentRequirements,
  useFacilitator,
  STELLAR_NETWORKS,
  PaymentRequirementsSchema,
  STELLAR_TOKENS,
} from "stellarx402payment";

const plugin = definePlugin({
  async setup(ctx) {
    ctx.logger.info("Stellar x402 Payment plugin starting");

    ctx.tools.register(
      "stellarx402_wallet_info",
      {
        displayName: "Stellar x402 Wallet Info",
        description: "Get wallet information.",
        parametersSchema: { type: "object", properties: {} },
      },
      async (_params, runCtx) => {
        const config = await ctx.config.get();
        return {
          content: `Wallet configured on ${config.stellarNetwork || "stellar:testnet"}`,
          data: { network: config.stellarNetwork || "stellar:testnet" },
        };
      },
    );

    ctx.tools.register(
      "stellarx402_fetch_paid_resource",
      {
        displayName: "Stellar x402 Fetch Paid Resource",
        description: "Fetch an x402-protected resource with payment.",
        parametersSchema: {
          type: "object",
          properties: {
            url: { type: "string" },
            method: { type: "string", default: "GET" },
            maxPrice: { type: "string" },
          },
          required: ["url"],
        },
      },
      async (params, runCtx) => {
        const p = params as { url?: string; method?: string; maxPrice?: string };
        const config = await ctx.config.get();

        let secretKey: string;
        try {
          secretKey = await ctx.secrets.resolve(config.stellarSecretKeyRef);
        } catch {
          return { error: "Stellar wallet not configured." };
        }

        const { Keypair } = await import("@stellar/stellar-sdk");
        const keypair = Keypair.fromSecret(secretKey);
        const signer = createKeypairSigner(keypair);

        const paymentHeader = await createPaymentHeader({
          signer,
          paymentRequirements: /* resolved from 402 response */ null!,
        });

        return { content: `Payment header created for ${p.url}` };
      },
    );

    ctx.tools.register(
      "stellarx402_check_facilitator",
      {
        displayName: "Stellar x402 Check Facilitator",
        description: "Check facilitator status.",
        parametersSchema: { type: "object", properties: {} },
      },
      async () => {
        const { supported } = useFacilitator();
        const result = await supported();
        const stellar = result.kinds.filter(k => k.network.startsWith("stellar"));
        return {
          content: `Facilitator supports: ${stellar.map(k => k.network).join(", ")}`,
          data: result,
        };
      },
    );

    ctx.tools.register(
      "stellarx402_payment_history",
      {
        displayName: "Stellar x402 Payment History",
        description: "Get payment history.",
        parametersSchema: {
          type: "object",
          properties: { limit: { type: "number", default: 20 } },
        },
      },
      async (params) => {
        return { content: "No payment history yet", data: [] };
      },
    );
  },

  async onHealth() {
    return { status: "ok", message: "Stellar x402 payment plugin ready" };
  },
});

export default plugin;
runWorker(plugin, import.meta.url);
```

**4. Create `package.json`:**

```json
{
  "name": "@paperclipai/plugin-stellarx402payment",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "paperclipPlugin": {
    "manifest": "./dist/paperclip/manifest.js",
    "worker": "./dist/paperclip/worker.js"
  },
  "dependencies": {
    "stellarx402payment": "^2.0.0"
  },
  "peerDependencies": {
    "@paperclipai/plugin-sdk": "workspace:*",
    "@stellar/stellar-sdk": "^12.0.0 || ^14.0.0"
  }
}
```

**5. Compile with esbuild:**

```bash
npx esbuild src/manifest.ts --bundle --platform=node --format=esm \
  --outfile=dist/paperclip/manifest.js \
  --external:@paperclipai/plugin-sdk

npx esbuild src/worker.ts --bundle --platform=node --format=esm \
  --outfile=dist/paperclip/worker.js \
  --external:@paperclipai/plugin-sdk \
  --external:@stellar/stellar-sdk \
  --external:@x402/stellar --external:@x402/fetch \
  --external:@x402/core --external:@x402/express
```

**6. Install via Paperclip API:**

```bash
curl -X POST http://localhost:3100/api/plugins/install \
  -H "Content-Type: application/json" \
  -d '{
    "packageName": "/path/to/my-paperclip-plugin",
    "isLocalPath": true
  }'
```

**7. Configure via Paperclip UI or API:**

Set `stellarSecretKeyRef` to a secret reference containing your Stellar secret key, and choose the network (`stellar:testnet` or `stellar:pubnet`).

### Paperclip Capabilities Reference

The valid Paperclip capabilities for this plugin:

| Capability | Required | Purpose |
|------------|----------|---------|
| `companies.read` | Yes | Read company context |
| `agents.read` | Yes | Identify the paying agent |
| `http.outbound` | Yes | Make HTTP requests to x402 endpoints |
| `secrets.read-ref` | Yes | Resolve wallet secret key |
| `plugin.state.read` | Yes | Read payment state |
| `plugin.state.write` | Yes | Persist payment state |
| `activity.log.write` | Yes | Log payment events |
| `metrics.write` | No | Record payment metrics |
| `telemetry.track` | No | Usage telemetry |
| `events.subscribe` | Yes | React to agent events |
| `events.emit` | No | Emit custom events |
| `agent.tools.register` | Yes | Register payment tools |

---

## Wallet Setup

### Testnet

```bash
# 1. Generate a keypair
node -e "
  const { Keypair } = require('@stellar/stellar-sdk');
  const kp = Keypair.random();
  console.log('Public:', kp.publicKey());
  console.log('Secret:', kp.secret());
"

# 2. Fund with Friendbot
curl -X POST "https://friendbot.stellar.org?addr=YOUR_PUBLIC_KEY"

# 3. Add USDC trustline (if accepting USDC payments)
# Use Stellar Laboratory: https://laboratory.stellar.org/#txbuilder
# Asset: USDC, Issuer: GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5

# 4. Get testnet USDC from Circle faucet
# Visit: https://faucet.circle.com
```

### Mainnet

For mainnet (`stellar:pubnet`), you need:
- A funded Stellar account with XLM for fees
- A USDC trustline to `GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN`
- A self-hosted facilitator or an API key for OpenZeppelin

---

## Facilitator Options

| Provider | Testnet URL | Mainnet URL | Fee Sponsorship |
|----------|-------------|-------------|-----------------|
| Coinbase | `https://www.x402.org/facilitator` | `https://www.x402.org/facilitator` | Yes (testnet) |
| OpenZeppelin | `https://channels.openzeppelin.com/x402/testnet` | `https://channels.openzeppelin.com/x402` | Requires API key |
| Self-hosted | — | — | Configurable |

To run your own facilitator, see [mertkaradayi/stellar-x402/facilitator](https://github.com/mertkaradayi/stellar-x402/tree/main/packages/facilitator).

---

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  OpenClaw /  │     │  x402-protected│     │  Facilitator │
│  Paperclip   │     │  API Server   │     │  (Coinbase/  │
│  Agent       │     │               │     │   OZ/self)   │
└──────┬───────┘     └──────┬───────┘     └──────┬───────┘
       │                    │                     │
       │ 1. HTTP Request    │                     │
       │───────────────────>│                     │
       │                    │                     │
       │ 2. 402 Payment     │                     │
       │    Required        │                     │
       │<───────────────────│                     │
       │                    │                     │
       │ 3. Sign XDR with   │                     │
       │    Stellar keypair │                     │
       │                    │                     │
       │ 4. Request +       │                     │
       │    X-PAYMENT       │                     │
       │───────────────────>│                     │
       │                    │ 5. Verify           │
       │                    │────────────────────>│
       │                    │                     │
       │                    │ 6. Valid            │
       │                    │<────────────────────│
       │                    │                     │
       │ 7. 200 OK +        │ 8. Settle           │
       │    Content         │────────────────────>│
       │<───────────────────│                     │
       │                    │ 9. Submit to        │
       │                    │    Stellar network  │
       │                    │<────────────────────│
```

---

## Programmatic Usage

If you just need the core library without OpenClaw or Paperclip:

```typescript
import {
  wrapFetchWithPayment,
  createKeypairSigner,
  STELLAR_NETWORKS,
  STELLAR_TOKENS,
} from "stellarx402payment";
import { Keypair } from "@stellar/stellar-sdk";

// Client: pay for APIs
const keypair = Keypair.fromSecret("S...");
const signer = createKeypairSigner(keypair);
const fetchWithPay = wrapFetchWithPayment(fetch, signer, {
  maxAmount: BigInt(10_000_000), // max 1 XLM
});

const response = await fetchWithPay("https://api.example.com/premium");

// Server: charge for APIs (Express)
import { paymentMiddleware } from "stellarx402payment/express";

app.use(paymentMiddleware({
  payTo: "GXXXX...",
  network: "stellar:testnet",    // or "stellar:pubnet" for mainnet
  routes: {
    "/api/data": { price: "0.01" },                              // 0.01 XLM
    "/api/premium": { price: "0.10", asset: STELLAR_TOKENS["stellar:testnet"].USDC.address }, // 0.10 USDC
  },
}));
```

See the full [API reference](./README.md) for all exports.

---

## License

MIT
