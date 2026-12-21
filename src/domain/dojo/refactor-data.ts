export interface RefactorRubricRule {
  id: string;
  label: string;
  description: string;
  check: (code: string) => boolean;
}

export interface RefactorChallengeSeed {
  slug: string;
  title: string;
  prompt: string;
  xpReward: number;
  starterCode: string;
  rules: readonly RefactorRubricRule[];
}

export const REFACTOR_CHALLENGES: readonly RefactorChallengeSeed[] = [
  {
    slug: "payment-strategy-refactor",
    title: "Refactor Checkout with Strategy Pattern",
    prompt:
      "The legacy `checkout()` function uses a growing `if/else` chain for payment providers. Refactor it to define a `PaymentStrategy` interface and pass the chosen strategy into `CheckoutService` (DIP + OCP).",
    xpReward: 50,
    starterCode: `export function checkout(method: string, amount: number): number {
  if (method === "card") {
    return amount * 1.029;
  } else if (method === "upi") {
    return amount;
  } else if (method === "paypal") {
    return amount * 1.035;
  }
  throw new Error("Unsupported payment method");
}
`,
    rules: [
      {
        id: "has-interface",
        label: "Defines a PaymentStrategy interface",
        description: "Declare an interface or type contract for interchangeable payment processors.",
        check: (code) => /interface\s+\w*Strategy/.test(code) || /type\s+\w*Strategy/.test(code),
      },
      {
        id: "no-if-else-chain",
        label: "Eliminates rigid if/else provider chain",
        description: "Remove hardcoded `else if` branches inside the checkout method.",
        check: (code) => !/else\s+if\s*\(/.test(code),
      },
      {
        id: "uses-class-or-injection",
        label: "Uses dependency injection",
        description: "Accept the strategy as a parameter or constructor dependency.",
        check: (code) =>
          /constructor\s*\([^)]*strategy/i.test(code) ||
          /\(\s*\w+\s*:\s*\w*Strategy/.test(code),
      },
      {
        id: "exports-service",
        label: "Exports clean implementations",
        description: "Keep your refactored contract/service exported for unit testing.",
        check: (code) => /export\s+(class|function|interface|const)/.test(code),
      },
    ],
  },
];

export interface RubricEvaluation {
  score: number;
  passed: boolean;
  results: Array<{ id: string; label: string; description: string; passed: boolean }>;
}

export function evaluateRefactorRubric(
  challenge: RefactorChallengeSeed,
  code: string
): RubricEvaluation {
  const results = challenge.rules.map((r) => ({
    id: r.id,
    label: r.label,
    description: r.description,
    passed: r.check(code),
  }));
  const passedCount = results.filter((r) => r.passed).length;
  const score = Math.round((passedCount / results.length) * 100);
  return {
    score,
    passed: score >= 75,
    results,
  };
}
