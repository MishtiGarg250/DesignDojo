import { describe, expect, it } from "vitest";
import { reviewBoardDesign } from "@/domain/board/design-review";
import { BOARD_TEMPLATES } from "@/domain/board/templates";
import type { BoardGraph } from "@/domain/board/types";

function getRule(graph: BoardGraph, id: string) {
  return reviewBoardDesign(graph).rules.find((r) => r.id === id);
}

describe("HLD Design Review Engine (6 rules)", () => {
  it("passes all 6 rules for every seeded template", () => {
    expect(BOARD_TEMPLATES.length).toBe(3);
    for (const template of BOARD_TEMPLATES) {
      const result = reviewBoardDesign(template.graph);
      expect(result.passedCount, template.key).toBe(6);
      expect(result.totalCount, template.key).toBe(6);
      expect(result.allPassed, template.key).toBe(true);
    }
  });

  it("fails all rules on an empty board", () => {
    const result = reviewBoardDesign({ nodes: [], edges: [] });
    expect(result.allPassed).toBe(false);
    expect(result.passedCount).toBe(0);
    expect(result.totalCount).toBe(6);
  });

  it("ignores sticky notes when checking connectivity", () => {
    const base = structuredClone(BOARD_TEMPLATES[0]!.graph);
    base.nodes.push({
      id: "extra-note",
      type: "note",
      position: { x: 0, y: 0 },
      data: { kind: "note", label: "Floating note", note: "No edges needed" },
    });
    expect(getRule(base, "all_connected")?.status).toBe("pass");
  });

  it("detects disconnected system components", () => {
    const graph = structuredClone(BOARD_TEMPLATES[0]!.graph);
    graph.nodes.push({
      id: "orphan-cache",
      type: "system",
      position: { x: 900, y: 0 },
      data: { kind: "cache", label: "Orphan Cache" },
    });
    const rule = getRule(graph, "all_connected");
    expect(rule?.status).toBe("fail");
    expect(rule?.message).toContain("Orphan Cache");
  });

  it("requires a directed path from Client to a persistent data store", () => {
    const graph = structuredClone(BOARD_TEMPLATES[0]!.graph);
    graph.edges = graph.edges.filter((e) => e.source !== "client-1");
    expect(getRule(graph, "client_reaches_store")?.status).toBe("fail");
  });

  it("requires every load balancer to fan out to 2+ distinct app servers", () => {
    const graph = structuredClone(BOARD_TEMPLATES[0]!.graph);
    graph.edges = graph.edges.filter((e) => !(e.source === "lb-1" && e.target === "app-2"));
    expect(getRule(graph, "lb_fans_out")?.status).toBe("fail");
  });

  it("requires a cache connected directly to an app server", () => {
    const graph = structuredClone(BOARD_TEMPLATES[0]!.graph);
    graph.edges = graph.edges.filter((e) => e.target !== "cache-1");
    expect(getRule(graph, "cache_next_to_app")?.status).toBe("fail");
  });

  it("flags direct App -> Worker bypass without a Queue", () => {
    const graph = structuredClone(BOARD_TEMPLATES[0]!.graph);
    graph.edges.push({ id: "bad-bypass", source: "app-1", target: "worker-1" });
    const rule = getRule(graph, "async_queue_worker");
    expect(rule?.status).toBe("fail");
    expect(rule?.message).toContain("direct App Server → Worker");
  });

  it("fails async rule when Queue -> Worker edge is removed", () => {
    const graph = structuredClone(BOARD_TEMPLATES[0]!.graph);
    graph.edges = graph.edges.filter((e) => e.source !== "queue-1");
    expect(getRule(graph, "async_queue_worker")?.status).toBe("fail");
  });

  it("passes data redundancy with replicas >= 2, shards >= 2, or a linked peer store", () => {
    const singleNodeFail: BoardGraph = {
      nodes: [
        { id: "db-1", type: "system", position: { x: 0, y: 0 }, data: { kind: "sql_db", label: "Primary DB", replicas: 1, shards: 1 } },
      ],
      edges: [],
    };
    expect(getRule(singleNodeFail, "data_redundancy")?.status).toBe("fail");

    const replicatedPass: BoardGraph = {
      nodes: [
        { id: "db-1", type: "system", position: { x: 0, y: 0 }, data: { kind: "sql_db", label: "Primary DB", replicas: 2, shards: 1 } },
      ],
      edges: [],
    };
    expect(getRule(replicatedPass, "data_redundancy")?.status).toBe("pass");

    const shardedPass: BoardGraph = {
      nodes: [
        { id: "db-1", type: "system", position: { x: 0, y: 0 }, data: { kind: "nosql_store", label: "NoSQL", replicas: 1, shards: 4 } },
      ],
      edges: [],
    };
    expect(getRule(shardedPass, "data_redundancy")?.status).toBe("pass");

    const peerStorePass: BoardGraph = {
      nodes: [
        { id: "db-1", type: "system", position: { x: 0, y: 0 }, data: { kind: "sql_db", label: "Primary" } },
        { id: "db-2", type: "system", position: { x: 200, y: 0 }, data: { kind: "sql_db", label: "Replica" } },
      ],
      edges: [{ id: "rep-edge", source: "db-1", target: "db-2" }],
    };
    expect(getRule(peerStorePass, "data_redundancy")?.status).toBe("pass");
  });
});
