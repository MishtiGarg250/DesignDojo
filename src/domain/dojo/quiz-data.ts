export interface QuizQuestionSeed {
  slug: string;
  track: "HLD" | "LLD";
  category: string;
  scenario: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  xpReward: number;
}

export const QUIZ_QUESTIONS: readonly QuizQuestionSeed[] = [
  // --- LLD: Design Patterns & SOLID (20 questions) ---
  {
    slug: "lld-strategy-payment",
    track: "LLD",
    category: "Strategy",
    scenario:
      "Your checkout service supports Credit Card, UPI, PayPal, and Crypto. Each payment method has different fee calculations and API steps, and you want to swap methods cleanly at runtime.",
    options: ["Singleton", "Strategy", "Decorator", "Observer"],
    correctIndex: 1,
    explanation:
      "Strategy encapsulates interchangeable algorithms behind a shared interface so checkout can delegate without a giant switch statement.",
    xpReward: 10,
  },
  {
    slug: "lld-strategy-shipping",
    track: "LLD",
    category: "Strategy",
    scenario:
      "An e-commerce app calculates shipping using Standard, Express, Overnight, or Drone delivery rules that change frequently and vary by region.",
    options: ["Strategy", "Factory", "Command", "Singleton"],
    correctIndex: 0,
    explanation:
      "Each delivery calculation is an interchangeable algorithm behind a ShippingStrategy interface.",
    xpReward: 10,
  },
  {
    slug: "lld-observer-stock-ticker",
    track: "LLD",
    category: "Observer",
    scenario:
      "When a stock price updates, a chart widget, an alert service, a portfolio calculator, and an audit logger must all react immediately without the price feed knowing about them.",
    options: ["State", "Factory", "Observer", "Command"],
    correctIndex: 2,
    explanation:
      "Observer decouples event producers from multiple subscribers that react independently when state changes.",
    xpReward: 10,
  },
  {
    slug: "lld-observer-order-events",
    track: "LLD",
    category: "Observer",
    scenario:
      "Placing an order should trigger an email confirmation, reserve inventory, emit analytics, and award loyalty points—and new side effects will be added next quarter.",
    options: ["Decorator", "Observer", "Singleton", "Strategy"],
    correctIndex: 1,
    explanation:
      "Publishing an OrderPlaced event to subscribed listeners keeps OrderService focused and open for extension.",
    xpReward: 10,
  },
  {
    slug: "lld-factory-notification",
    track: "LLD",
    category: "Factory",
    scenario:
      "Based on a user's channel preference string ('email' | 'sms' | 'push'), your service constructs the appropriate notifier class without callers importing concrete constructors.",
    options: ["Factory", "Observer", "State", "Decorator"],
    correctIndex: 0,
    explanation:
      "Factory centralizes runtime object creation behind a single function/method so callers depend only on the Notifier interface.",
    xpReward: 10,
  },
  {
    slug: "lld-factory-document-export",
    track: "LLD",
    category: "Factory",
    scenario:
      "A reporting tool exports data as PDF, CSV, or XLSX depending on a query parameter. You want to avoid scattering new PdfExporter() checks across controllers.",
    options: ["Command", "Singleton", "Factory", "Decorator"],
    correctIndex: 2,
    explanation:
      "A Factory maps the requested format to the matching Exporter implementation in one place.",
    xpReward: 10,
  },
  {
    slug: "lld-decorator-coffee-addons",
    track: "LLD",
    category: "Decorator",
    scenario:
      "A café POS lets customers stack any combination of Milk, Oat Milk, Extra Shot, Caramel, and Whip on top of any base drink without creating dozens of subclasses.",
    options: ["State", "Decorator", "Factory", "Observer"],
    correctIndex: 1,
    explanation:
      "Decorator wraps objects implementing the same Beverage interface so features compose dynamically at runtime.",
    xpReward: 10,
  },
  {
    slug: "lld-decorator-http-client",
    track: "LLD",
    category: "Decorator",
    scenario:
      "You want to optionally layer retry logic, request logging, response caching, and compression around a base HttpClient interface in any order.",
    options: ["Decorator", "Singleton", "State", "Command"],
    correctIndex: 0,
    explanation:
      "Wrapping a core HttpClient with composable Decorator middlewares avoids inheritance explosion.",
    xpReward: 10,
  },
  {
    slug: "lld-state-vending-machine",
    track: "LLD",
    category: "State",
    scenario:
      "A vending machine behaves differently depending on whether it is Idle, HasMoney, Dispensing, or OutOfStock. Calling dispense() while Idle must fail cleanly.",
    options: ["Strategy", "State", "Factory", "Observer"],
    correctIndex: 1,
    explanation:
      "State models each lifecycle phase as an object that owns valid actions and transitions, eliminating fragile boolean flags.",
    xpReward: 10,
  },
  {
    slug: "lld-state-order-lifecycle",
    track: "LLD",
    category: "State",
    scenario:
      "An order moves through Draft → Paid → Packed → Shipped → Delivered, and invalid transitions like shipping a Cancelled order should be impossible.",
    options: ["Singleton", "Command", "State", "Decorator"],
    correctIndex: 2,
    explanation:
      "Explicit State objects enforce legal lifecycle transitions and keep each status's rules cohesive.",
    xpReward: 10,
  },
  {
    slug: "lld-command-undo-redo",
    track: "LLD",
    category: "Command",
    scenario:
      "You are building a collaborative diagram editor that needs multi-step Undo/Redo, keyboard macro recording, and action history replay.",
    options: ["Command", "Observer", "Factory", "Singleton"],
    correctIndex: 0,
    explanation:
      "Command turns each action into an object with execute() and undo() methods that can be pushed onto history stacks.",
    xpReward: 10,
  },
  {
    slug: "lld-command-smart-remote",
    track: "LLD",
    category: "Command",
    scenario:
      "A programmable remote control has 6 buttons that users can bind to arbitrary actions like turning on lights, dimming a thermostat, or locking a door.",
    options: ["Strategy", "Command", "Decorator", "State"],
    correctIndex: 1,
    explanation:
      "Encapsulating each button press as a Command decouples the remote button from the specific device API.",
    xpReward: 10,
  },
  {
    slug: "lld-singleton-prisma-pool",
    track: "LLD",
    category: "Singleton",
    scenario:
      "During Next.js dev hot reloads, creating a fresh PrismaClient per request quickly exhausts PostgreSQL's max connection limit. Which pattern prevents duplicate pools?",
    options: ["Factory", "Observer", "Singleton", "Decorator"],
    correctIndex: 2,
    explanation:
      "Singleton ensures only one shared connection pool instance exists across the runtime.",
    xpReward: 10,
  },
  {
    slug: "lld-singleton-pitfall",
    track: "LLD",
    category: "Singleton",
    scenario:
      "Which is the biggest downside of overusing Singleton for business-logic services?",
    options: [
      "It always doubles memory usage",
      "Hidden global state leaks across tests and tightly couples callers",
      "It cannot work with TypeScript interfaces",
      "It prevents using async/await",
    ],
    correctIndex: 1,
    explanation:
      "Singletons introduce hidden global dependencies that are harder to mock, reset, and isolate in unit tests.",
    xpReward: 10,
  },
  {
    slug: "lld-solid-srp",
    track: "LLD",
    category: "SOLID",
    scenario:
      "A single UserManager class validates passwords, sends SMTP emails, writes SQL queries, and formats CSV reports. Which principle does it violate first?",
    options: [
      "Liskov Substitution (LSP)",
      "Single Responsibility (SRP)",
      "Interface Segregation (ISP)",
      "Open/Closed (OCP)",
    ],
    correctIndex: 1,
    explanation:
      "SRP states a class should have one reason to change; UserManager mixes four unrelated responsibilities.",
    xpReward: 10,
  },
  {
    slug: "lld-solid-dip",
    track: "LLD",
    category: "SOLID",
    scenario:
      "OrderService directly instantiates `new StripeClient()` inside its method, making unit tests hit the network and switching providers painful. Which principle fixes this?",
    options: [
      "Dependency Inversion (DIP)",
      "Single Responsibility (SRP)",
      "Singleton",
      "Command",
    ],
    correctIndex: 0,
    explanation:
      "DIP says high-level business logic should depend on an abstraction (PaymentGateway interface) injected into the constructor.",
    xpReward: 10,
  },
  {
    slug: "lld-solid-lsp",
    track: "LLD",
    category: "SOLID",
    scenario:
      "A ReadOnlyFile subclass extends File and throws `new Error('Not supported')` inside `write()`. Which principle is violated?",
    options: [
      "Open/Closed (OCP)",
      "Liskov Substitution (LSP)",
      "Single Responsibility (SRP)",
      "Observer",
    ],
    correctIndex: 1,
    explanation:
      "LSP requires subtypes to honor the behavioral contract of their base type without surprise exceptions.",
    xpReward: 10,
  },
  {
    slug: "lld-solid-isp",
    track: "LLD",
    category: "SOLID",
    scenario:
      "A Worker interface forces both robots and humans to implement `eatLunch()` and `sleep()`. Splitting it into smaller role interfaces follows which principle?",
    options: [
      "Interface Segregation (ISP)",
      "Dependency Inversion (DIP)",
      "Singleton",
      "State",
    ],
    correctIndex: 0,
    explanation:
      "ISP recommends small, focused interfaces so implementers aren't forced to depend on methods they don't use.",
    xpReward: 10,
  },
  {
    slug: "lld-solid-ocp",
    track: "LLD",
    category: "SOLID",
    scenario:
      "Every time marketing launches a new coupon type, engineers must edit the core `calculateDiscount()` method and risk breaking existing coupons. Which principle should guide a refactor?",
    options: [
      "Open/Closed (OCP)",
      "Interface Segregation (ISP)",
      "Singleton",
      "Command",
    ],
    correctIndex: 0,
    explanation:
      "OCP encourages making the system open for extension (adding new Discount classes) without modifying existing tested code.",
    xpReward: 10,
  },
  {
    slug: "lld-strategy-vs-state",
    track: "LLD",
    category: "State",
    scenario:
      "Strategy and State have nearly identical class diagrams. What is the key conceptual difference between them?",
    options: [
      "Strategy only works with static methods",
      "State handles transitions driven by internal lifecycle rules; Strategy lets callers swap independent algorithms",
      "State requires inheritance while Strategy forbids it",
      "Strategy is only for databases",
    ],
    correctIndex: 1,
    explanation:
      "Intent separates them: callers pick a Strategy; State objects transition among themselves as lifecycle events occur.",
    xpReward: 10,
  },

  // --- HLD: System Design Tradeoffs (12 questions) ---
  {
    slug: "hld-scaling-stateless",
    track: "HLD",
    category: "Scaling",
    scenario:
      "You add a second app server behind a load balancer, and users randomly get logged out every few requests. What is the cleanest fix?",
    options: [
      "Buy a much larger CPU for server 1",
      "Store sessions externally (e.g., Redis or signed JWTs) so app servers stay stateless",
      "Disable the load balancer health check",
      "Turn off HTTPS",
    ],
    correctIndex: 1,
    explanation:
      "Horizontal scaling requires stateless app servers; externalizing sessions to Redis or stateless JWTs lets any node serve any user.",
    xpReward: 10,
  },
  {
    slug: "hld-lb-l4-vs-l7",
    track: "HLD",
    category: "Load Balancing",
    scenario:
      "You want to route `/api/*` to REST servers and `/ws` to WebSocket servers while terminating TLS at the load balancer. Which layer do you need?",
    options: [
      "Layer 4 (TCP/UDP only)",
      "Layer 7 (Application / HTTP)",
      "Layer 2 (MAC switching)",
      "DNS Round Robin only",
    ],
    correctIndex: 1,
    explanation:
      "L7 load balancers understand HTTP paths, headers, and cookies, enabling path-based routing and TLS termination.",
    xpReward: 10,
  },
  {
    slug: "hld-cache-stampede",
    track: "HLD",
    category: "Caching",
    scenario:
      "A viral homepage cache key expires at midnight, and 50,000 concurrent requests hammer PostgreSQL simultaneously. What is this called, and how do you mitigate it?",
    options: [
      "Cache stampede — use request coalescing, jittered TTLs, or early refresh",
      "Split-brain — add more DNS servers",
      "Dead-letter queue — drop all reads for 1 hour",
      "Sharding — switch to SQLite",
    ],
    correctIndex: 0,
    explanation:
      "Cache stampede (thundering herd) happens when a hot key expires under heavy load; singleflight locking and jittered TTLs prevent DB overload.",
    xpReward: 10,
  },
  {
    slug: "hld-cache-aside",
    track: "HLD",
    category: "Caching",
    scenario:
      "Which caching pattern checks Redis first, queries PostgreSQL on a miss, and populates Redis with a TTL before returning?",
    options: ["Write-back", "Cache-aside (lazy loading)", "Consistent hashing", "Two-phase commit"],
    correctIndex: 1,
    explanation:
      "Cache-aside loads keys lazily on demand and degrades gracefully if the cache goes down.",
    xpReward: 10,
  },
  {
    slug: "hld-db-scaling-order",
    track: "HLD",
    category: "Databases",
    scenario:
      "Your PostgreSQL database is hitting 85% CPU from read-heavy queries on a single unindexed column. What should you try FIRST?",
    options: [
      "Shard across 16 PostgreSQL instances immediately",
      "Add an appropriate index (and verify with EXPLAIN) before adding replicas or sharding",
      "Rewrite everything in assembly",
      "Remove primary keys",
    ],
    correctIndex: 1,
    explanation:
      "Scale databases in order: indexing → caching → read replicas → vertical scaling → sharding last.",
    xpReward: 10,
  },
  {
    slug: "hld-db-sharding-hot-key",
    track: "HLD",
    category: "Databases",
    scenario:
      "You shard an orders table by `order_created_date` across 8 servers, and the newest shard constantly hits 100% CPU while older shards sit idle. Why?",
    options: [
      "Range-based sharding on monotonic timestamps creates a write hot shard",
      "Hash sharding always drops old rows",
      "SQL doesn't support timestamps",
      "Read replicas cannot accept reads",
    ],
    correctIndex: 0,
    explanation:
      "All new writes fall into the latest date range. Hash-based sharding on a high-cardinality key spreads writes evenly.",
    xpReward: 10,
  },
  {
    slug: "hld-queues-idempotency",
    track: "HLD",
    category: "Queues",
    scenario:
      "Your SQS-backed billing worker occasionally processes a message twice after a crash. What guarantees a customer is never charged twice?",
    options: [
      "Removing retry logic completely",
      "Making the worker idempotent using a unique idempotency key / deduplication record",
      "Increasing the HTTP timeout to 10 minutes",
      "Switching from JSON to XML",
    ],
    correctIndex: 1,
    explanation:
      "At-least-once delivery is standard in distributed queues, so consumers must be idempotent.",
    xpReward: 10,
  },
  {
    slug: "hld-queues-dlq",
    track: "HLD",
    category: "Queues",
    scenario:
      "A malformed job payload fails every retry and blocks workers indefinitely. Where should it go after N failed attempts?",
    options: [
      "Back to the front of the main queue",
      "To a Dead-Letter Queue (DLQ) for inspection and replay",
      "Into browser localStorage",
      "Into the CDN edge cache",
    ],
    correctIndex: 1,
    explanation:
      "A DLQ isolates poison messages so healthy traffic keeps flowing while engineers debug and replay failures.",
    xpReward: 10,
  },
  {
    slug: "hld-cap-partition",
    track: "HLD",
    category: "CAP & Consistency",
    scenario:
      "During a network partition in a bank ledger system, the safest CAP choice is usually:",
    options: [
      "CP — reject writes on the minority side to avoid inconsistent balances",
      "AP — allow conflicting withdrawals and reconcile later",
      "CA — assume network partitions never happen",
      "Drop the database replicas",
    ],
    correctIndex: 0,
    explanation:
      "When correctness is critical (balances, seat bookings), choose CP over serving stale or conflicting writes.",
    xpReward: 10,
  },
  {
    slug: "hld-cap-read-your-writes",
    track: "HLD",
    category: "CAP & Consistency",
    scenario:
      "A user updates their bio and refreshes the page, only to see their old bio because of replica lag. Which consistency guarantee fixes this experience?",
    options: [
      "Read-your-writes consistency (route their recent reads to the primary)",
      "Eventual consistency with a 10-minute delay",
      "Removing the CDN",
      "Disabling database backups",
    ],
    correctIndex: 0,
    explanation:
      "Read-your-writes ensures a user immediately observes their own updates even while other viewers see eventual consistency.",
    xpReward: 10,
  },
  {
    slug: "hld-rate-limit-token-bucket",
    track: "HLD",
    category: "Rate Limiting",
    scenario:
      "You want an API rate limiter that enforces an average of 60 req/min while still allowing short legitimate bursts (e.g., loading a page triggers 10 requests at once). Which algorithm fits best?",
    options: ["Fixed Window with 1 req/sec cap", "Token Bucket", "Hash Ring", "Bloom Filter"],
    correctIndex: 1,
    explanation:
      "Token Bucket supports configurable burst capacity while enforcing a steady long-term refill rate.",
    xpReward: 10,
  },
  {
    slug: "hld-cdn-presigned-upload",
    track: "HLD",
    category: "CDN & Blob Storage",
    scenario:
      "Students upload 200 MB demo videos to your platform. What is the best architecture so app servers don't run out of memory or bandwidth?",
    options: [
      "Store videos as BYTEA blobs inside PostgreSQL",
      "Issue a presigned URL so clients upload directly to Blob Storage, save metadata in SQL, and serve via CDN",
      "Base64-encode videos inside JWT cookies",
      "Keep videos inside Redis cache permanently",
    ],
    correctIndex: 1,
    explanation:
      "Presigned URLs offload heavy binary uploads to object storage (S3/R2/GCS), SQL holds lightweight metadata, and a CDN serves reads fast globally.",
    xpReward: 10,
  },
];
