# Solana Agent Allowance Demo

This repository is a runnable TypeScript code sample for Solana Native Subscriptions and Allowances.

It demonstrates three practical payment flows:

1. **Fixed delegation** for an AI agent with a hard USDC API budget.
2. **Subscription plan** for a Canadian API company selling a monthly developer tier.
3. **Recurring delegation** for a Canadian open-source collective paying a contractor retainer.

The demo focuses on the application layer that most teams need before sending transactions: translating product terms into an auditable payment plan, identifying the correct Solana Subscriptions flow, and attaching user-facing risk controls. The output names the corresponding `@solana/subscriptions` overlay instruction builders that a production wallet or backend would call.

## Why this is useful

Native subscriptions are not just a new payment method. They are a way to express bounded trust:

- an AI agent can spend only inside a fixed allowance;
- an API provider can collect only under accepted plan terms;
- a contractor can pull only up to a recurring cap;
- the user can revoke or cancel without relying on merchant support.

This sample shows how an app can model those commitments before it asks the user to sign.

## Run it

```bash
npm install
npm run demo
```

Expected output includes a rendered instruction flow for each scenario, for example:

```text
# Bounded AI Agent API Budget

Model: fixed-delegation
Token program: spl-token

Toronto founder wallet authorizes agent-payments.pay.sh to spend up to 25 USDC before 2026-06-30T23:59:59.000Z for: pay.sh Google Cloud APIs, Solana RPC usage, security scan API.

Instruction flow:
1. Initialize subscription authority - Create or reuse the Subscription Authority PDA for the user and mint so multiple delegations can coexist against one token account. (getInitSubscriptionAuthorityOverlayInstructionAsync(...))
2. Create fixed delegation - Encode the total spend cap and expiry timestamp for the AI agent. (getCreateFixedDelegationOverlayInstructionAsync(...))
3. Pull usage payment - Let the API gateway collect only while the remaining allowance is sufficient. (getTransferFixedOverlayInstructionAsync(...))
4. Revoke unused allowance - Close the delegation after the workflow or when the user disables the agent. (getRevokeDelegationOverlayInstruction(...))
```

## Test it

```bash
npm test
npm run build
```

## How this maps to Solana Subscriptions

The official program creates a Subscription Authority PDA for a user's `(wallet, mint)` pair. The token account approves that authority, while separate delegation accounts enforce the real business rules.

This lets one token account support multiple simultaneous relationships:

- fixed delegation: total spend cap plus optional expiry;
- recurring delegation: per-period cap that resets each cycle;
- subscription plan: merchant-published terms accepted by subscribers.

This repository models the pre-transaction planning layer and names the production SDK calls. A production integration would replace the rendered `sdkEquivalent` strings with calls from `@solana/subscriptions`, then send the generated instructions through the wallet or backend signer.

## Canadian context

The sample uses Canadian-flavored scenarios because the bounty is sponsored by Superteam Canada:

- a Toronto founder giving an AI agent a bounded API budget;
- a Vancouver API company selling a stablecoin subscription plan;
- a Montreal open-source collective paying a recurring contractor retainer.

These are intentionally practical use cases. They avoid speculative token mechanics and focus on stablecoin billing, developer infrastructure, and controlled automation.

## Sources

- Solana Foundation announcement: https://solana.com/news/subscriptions-and-allowances
- Solana Subscriptions repository: https://github.com/solana-foundation/subscriptions
- Solana Subscription Plan docs: https://solana.com/docs/payments/subscriptions/subscription-plan
- Chainstack guide: https://docs.chainstack.com/docs/solana-subscriptions-and-allowances
