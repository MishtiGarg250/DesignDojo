import { z } from "zod";

export const BOARD_COMPONENT_KINDS = [
  "client",
  "cdn",
  "load_balancer",
  "api_gateway",
  "app_server",
  "worker",
  "cache",
  "sql_db",
  "nosql_store",
  "blob_storage",
  "queue",
  "note",
] as const;

export type BoardComponentKind = (typeof BOARD_COMPONENT_KINDS)[number];

export const DATA_STORE_KINDS: ReadonlySet<BoardComponentKind> = new Set([
  "sql_db",
  "nosql_store",
  "blob_storage",
]);

export const PRIMARY_DB_KINDS: ReadonlySet<BoardComponentKind> = new Set([
  "sql_db",
  "nosql_store",
]);

export interface ComponentMeta {
  kind: BoardComponentKind;
  label: string;
  shortLabel: string;
  description: string;
  category: "Edge" | "Compute" | "Data" | "Async" | "Annotation";
}

export const COMPONENT_CATALOG: readonly ComponentMeta[] = [
  {
    kind: "client",
    label: "Client",
    shortLabel: "Client",
    description: "Browser, mobile app, or API consumer",
    category: "Edge",
  },
  {
    kind: "cdn",
    label: "CDN",
    shortLabel: "CDN",
    description: "Edge cache for static assets & media",
    category: "Edge",
  },
  {
    kind: "load_balancer",
    label: "Load Balancer",
    shortLabel: "LB",
    description: "Distributes traffic across app servers",
    category: "Edge",
  },
  {
    kind: "api_gateway",
    label: "API Gateway",
    shortLabel: "Gateway",
    description: "Auth, routing, and rate limiting",
    category: "Edge",
  },
  {
    kind: "app_server",
    label: "App Server",
    shortLabel: "App",
    description: "Stateless application / API instance",
    category: "Compute",
  },
  {
    kind: "worker",
    label: "Worker",
    shortLabel: "Worker",
    description: "Async background job processor",
    category: "Compute",
  },
  {
    kind: "cache",
    label: "Cache",
    shortLabel: "Cache",
    description: "In-memory store (e.g., Redis)",
    category: "Data",
  },
  {
    kind: "sql_db",
    label: "SQL DB",
    shortLabel: "SQL",
    description: "Relational database (e.g., PostgreSQL)",
    category: "Data",
  },
  {
    kind: "nosql_store",
    label: "NoSQL Store",
    shortLabel: "NoSQL",
    description: "Key-value, document, or wide-column store",
    category: "Data",
  },
  {
    kind: "blob_storage",
    label: "Blob Storage",
    shortLabel: "Blob",
    description: "Object store for files, images, videos",
    category: "Data",
  },
  {
    kind: "queue",
    label: "Queue",
    shortLabel: "Queue",
    description: "Message queue or event log (SQS / Kafka)",
    category: "Async",
  },
  {
    kind: "note",
    label: "Note",
    shortLabel: "Note",
    description: "Sticky note for tradeoffs & assumptions",
    category: "Annotation",
  },
] as const;

export const COMPONENT_META_MAP: Record<BoardComponentKind, ComponentMeta> = Object.fromEntries(
  COMPONENT_CATALOG.map((item) => [item.kind, item])
) as Record<BoardComponentKind, ComponentMeta>;

export const boardNodeDataSchema = z.object({
  kind: z.enum(BOARD_COMPONENT_KINDS),
  label: z.string().min(1).max(80),
  note: z.string().max(500).optional(),
  replicas: z.number().int().min(1).max(100).optional(),
  shards: z.number().int().min(1).max(1000).optional(),
});

export type BoardNodeData = z.infer<typeof boardNodeDataSchema>;

export const boardNodeSchema = z.object({
  id: z.string().min(1).max(80),
  type: z.enum(["system", "note"]).default("system"),
  position: z.object({
    x: z.number().finite().min(-10000).max(10000),
    y: z.number().finite().min(-10000).max(10000),
  }),
  data: boardNodeDataSchema,
});

export type BoardNode = z.infer<typeof boardNodeSchema>;

export const boardEdgeSchema = z.object({
  id: z.string().min(1).max(160),
  source: z.string().min(1).max(80),
  target: z.string().min(1).max(80),
  label: z.string().max(60).optional(),
  animated: z.boolean().optional(),
});

export type BoardEdge = z.infer<typeof boardEdgeSchema>;

export const boardGraphSchema = z.object({
  nodes: z.array(boardNodeSchema).max(100),
  edges: z.array(boardEdgeSchema).max(250),
});

export type BoardGraph = z.infer<typeof boardGraphSchema>;
