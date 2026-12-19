import type { BoardGraph } from "@/domain/board/types";

export interface BoardTemplateSeed {
  key: string;
  title: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  order: number;
  graph: BoardGraph;
}

export const BOARD_TEMPLATES: readonly BoardTemplateSeed[] = [
  {
    key: "url-shortener",
    title: "URL Shortener",
    description:
      "Read-heavy short link redirect service with CDN/LB fan-out, Redis cache, sharded SQL DB, and async click analytics.",
    difficulty: "Beginner",
    order: 1,
    graph: {
      nodes: [
        {
          id: "client-1",
          type: "system",
          position: { x: 40, y: 200 },
          data: { kind: "client", label: "Web / Mobile Client" },
        },
        {
          id: "cdn-1",
          type: "system",
          position: { x: 240, y: 80 },
          data: { kind: "cdn", label: "Edge CDN" },
        },
        {
          id: "lb-1",
          type: "system",
          position: { x: 240, y: 220 },
          data: { kind: "load_balancer", label: "Load Balancer" },
        },
        {
          id: "app-1",
          type: "system",
          position: { x: 470, y: 120 },
          data: { kind: "app_server", label: "App Server A" },
        },
        {
          id: "app-2",
          type: "system",
          position: { x: 470, y: 290 },
          data: { kind: "app_server", label: "App Server B" },
        },
        {
          id: "cache-1",
          type: "system",
          position: { x: 720, y: 60 },
          data: { kind: "cache", label: "Redis Cache" },
        },
        {
          id: "sql-1",
          type: "system",
          position: { x: 720, y: 195 },
          data: { kind: "sql_db", label: "URL Mapping DB", replicas: 2, shards: 4 },
        },
        {
          id: "queue-1",
          type: "system",
          position: { x: 720, y: 340 },
          data: { kind: "queue", label: "Analytics Queue" },
        },
        {
          id: "worker-1",
          type: "system",
          position: { x: 960, y: 340 },
          data: { kind: "worker", label: "Analytics Worker" },
        },
        {
          id: "note-1",
          type: "note",
          position: { x: 40, y: 340 },
          data: {
            kind: "note",
            label: "Key Tradeoff",
            note: "302 redirect keeps analytics accurate; hot short codes stay in Redis/CDN.",
          },
        },
      ],
      edges: [
        { id: "e-c-cdn", source: "client-1", target: "cdn-1" },
        { id: "e-cdn-lb", source: "cdn-1", target: "lb-1" },
        { id: "e-c-lb", source: "client-1", target: "lb-1" },
        { id: "e-lb-a1", source: "lb-1", target: "app-1" },
        { id: "e-lb-a2", source: "lb-1", target: "app-2" },
        { id: "e-a1-cache", source: "app-1", target: "cache-1" },
        { id: "e-a2-cache", source: "app-2", target: "cache-1" },
        { id: "e-a1-sql", source: "app-1", target: "sql-1" },
        { id: "e-a2-sql", source: "app-2", target: "sql-1" },
        { id: "e-a2-q", source: "app-2", target: "queue-1", label: "click event", animated: true },
        { id: "e-q-w", source: "queue-1", target: "worker-1", animated: true },
      ],
    },
  },
  {
    key: "chat-app",
    title: "Chat App",
    description:
      "Real-time messaging backend with WebSocket app servers, presence cache, replicated NoSQL message store, blob media, and push queue.",
    difficulty: "Intermediate",
    order: 2,
    graph: {
      nodes: [
        {
          id: "client-1",
          type: "system",
          position: { x: 30, y: 200 },
          data: { kind: "client", label: "Chat Client" },
        },
        {
          id: "gw-1",
          type: "system",
          position: { x: 200, y: 200 },
          data: { kind: "api_gateway", label: "API Gateway" },
        },
        {
          id: "lb-1",
          type: "system",
          position: { x: 380, y: 200 },
          data: { kind: "load_balancer", label: "L7 Load Balancer" },
        },
        {
          id: "app-1",
          type: "system",
          position: { x: 580, y: 110 },
          data: { kind: "app_server", label: "WS Server 1" },
        },
        {
          id: "app-2",
          type: "system",
          position: { x: 580, y: 290 },
          data: { kind: "app_server", label: "WS Server 2" },
        },
        {
          id: "cache-1",
          type: "system",
          position: { x: 810, y: 40 },
          data: { kind: "cache", label: "Presence Cache" },
        },
        {
          id: "nosql-1",
          type: "system",
          position: { x: 810, y: 165 },
          data: { kind: "nosql_store", label: "Messages Store", replicas: 3, shards: 8 },
        },
        {
          id: "blob-1",
          type: "system",
          position: { x: 810, y: 280 },
          data: { kind: "blob_storage", label: "Media Bucket" },
        },
        {
          id: "queue-1",
          type: "system",
          position: { x: 810, y: 390 },
          data: { kind: "queue", label: "Push Queue" },
        },
        {
          id: "worker-1",
          type: "system",
          position: { x: 1030, y: 390 },
          data: { kind: "worker", label: "Push Worker" },
        },
        {
          id: "note-1",
          type: "note",
          position: { x: 30, y: 340 },
          data: {
            kind: "note",
            label: "Delivery Flow",
            note: "Store message in NoSQL first, push online via WS, queue offline notifications.",
          },
        },
      ],
      edges: [
        { id: "e-c-gw", source: "client-1", target: "gw-1" },
        { id: "e-gw-lb", source: "gw-1", target: "lb-1" },
        { id: "e-lb-a1", source: "lb-1", target: "app-1" },
        { id: "e-lb-a2", source: "lb-1", target: "app-2" },
        { id: "e-a1-cache", source: "app-1", target: "cache-1" },
        { id: "e-a2-cache", source: "app-2", target: "cache-1" },
        { id: "e-a1-nosql", source: "app-1", target: "nosql-1" },
        { id: "e-a2-nosql", source: "app-2", target: "nosql-1" },
        { id: "e-a1-blob", source: "app-1", target: "blob-1" },
        { id: "e-a2-q", source: "app-2", target: "queue-1", label: "offline notify", animated: true },
        { id: "e-q-w", source: "queue-1", target: "worker-1", animated: true },
      ],
    },
  },
  {
    key: "news-feed",
    title: "News Feed",
    description:
      "Social feed architecture combining hybrid fan-out workers, timeline cache, replicated SQL graph, media CDN, and blob storage.",
    difficulty: "Advanced",
    order: 3,
    graph: {
      nodes: [
        {
          id: "client-1",
          type: "system",
          position: { x: 30, y: 190 },
          data: { kind: "client", label: "Social Client" },
        },
        {
          id: "cdn-1",
          type: "system",
          position: { x: 230, y: 70 },
          data: { kind: "cdn", label: "Media CDN" },
        },
        {
          id: "lb-1",
          type: "system",
          position: { x: 230, y: 240 },
          data: { kind: "load_balancer", label: "Load Balancer" },
        },
        {
          id: "app-1",
          type: "system",
          position: { x: 460, y: 140 },
          data: { kind: "app_server", label: "Feed Service 1" },
        },
        {
          id: "app-2",
          type: "system",
          position: { x: 460, y: 310 },
          data: { kind: "app_server", label: "Feed Service 2" },
        },
        {
          id: "cache-1",
          type: "system",
          position: { x: 700, y: 70 },
          data: { kind: "cache", label: "Timeline Cache" },
        },
        {
          id: "sql-1",
          type: "system",
          position: { x: 700, y: 195 },
          data: { kind: "sql_db", label: "Users & Graph DB", replicas: 2, shards: 2 },
        },
        {
          id: "blob-1",
          type: "system",
          position: { x: 700, y: 310 },
          data: { kind: "blob_storage", label: "Post Media Store" },
        },
        {
          id: "queue-1",
          type: "system",
          position: { x: 700, y: 420 },
          data: { kind: "queue", label: "Fan-out Queue" },
        },
        {
          id: "worker-1",
          type: "system",
          position: { x: 930, y: 420 },
          data: { kind: "worker", label: "Fan-out Worker" },
        },
        {
          id: "note-1",
          type: "note",
          position: { x: 30, y: 350 },
          data: {
            kind: "note",
            label: "Celebrity Accounts",
            note: "Push fan-out for normal users; pull on read for mega-influencers.",
          },
        },
      ],
      edges: [
        { id: "e-c-cdn", source: "client-1", target: "cdn-1" },
        { id: "e-cdn-blob", source: "cdn-1", target: "blob-1" },
        { id: "e-c-lb", source: "client-1", target: "lb-1" },
        { id: "e-lb-a1", source: "lb-1", target: "app-1" },
        { id: "e-lb-a2", source: "lb-1", target: "app-2" },
        { id: "e-a1-cache", source: "app-1", target: "cache-1" },
        { id: "e-a2-cache", source: "app-2", target: "cache-1" },
        { id: "e-a1-sql", source: "app-1", target: "sql-1" },
        { id: "e-a2-sql", source: "app-2", target: "sql-1" },
        { id: "e-a2-blob", source: "app-2", target: "blob-1" },
        { id: "e-a2-q", source: "app-2", target: "queue-1", label: "new post", animated: true },
        { id: "e-q-w", source: "queue-1", target: "worker-1", animated: true },
      ],
    },
  },
];
