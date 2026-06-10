import { planScenario, renderPlan } from './planner.js';
import type { Scenario } from './types.js';

const scenarios: Scenario[] = [
  {
    kind: 'agent-api-budget',
    user: 'Toronto founder wallet',
    delegate: 'agent-payments.pay.sh',
    mint: 'USDC',
    budget: { amount: 25, symbol: 'USDC' },
    expiresAtIso: '2026-06-30T23:59:59.000Z',
    tokenProgram: 'spl-token',
    allowedServices: ['pay.sh Google Cloud APIs', 'Solana RPC usage', 'security scan API'],
  },
  {
    kind: 'api-subscription-plan',
    merchant: 'Vancouver Data API Co.',
    planName: 'Builder Pro',
    mint: 'USDC',
    price: { amount: 49, symbol: 'USDC' },
    cadenceDays: 30,
    tokenProgram: 'token-2022',
    pullers: ['merchant billing worker', 'backup billing worker'],
  },
  {
    kind: 'contractor-retainer',
    payer: 'Montreal open-source collective',
    contractor: 'Rust security reviewer',
    mint: 'USDG',
    periodBudget: { amount: 750, symbol: 'USDG' },
    periodDays: 14,
    expiresAtIso: '2026-09-30T23:59:59.000Z',
    tokenProgram: 'spl-token',
    jurisdictionNote:
      'This is settlement infrastructure only; tax documents, employment classification, and invoices remain offchain business obligations.',
  },
];

for (const scenario of scenarios) {
  console.log(renderPlan(planScenario(scenario)));
  console.log('\n---\n');
}
