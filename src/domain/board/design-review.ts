import {
  DATA_STORE_KINDS,
  PRIMARY_DB_KINDS,
  type BoardComponentKind,
  type BoardEdge,
  type BoardGraph,
  type BoardNode,
} from "@/domain/board/types";

export type ReviewStatus = "pass" | "fail" | "warn";

export interface ReviewRuleResult {
  id:
    | "all_connected"
    | "client_reaches_store"
    | "lb_fans_out"
    | "cache_next_to_app"
    | "async_queue_worker"
    | "data_redundancy";
  title: string;
  status: ReviewStatus;
  message: string;
}

export interface DesignReviewResult {
  rules: ReviewRuleResult[];
  passedCount: number;
  totalCount: number;
  allPassed: boolean;
}

function buildAdjacency(nodes: BoardNode[], edges: BoardEdge[]) {
  const validIds = new Set(nodes.map((n) => n.id));
  const outgoing = new Map<string, string[]>();
  const undirected = new Map<string, string[]>();

  for (const node of nodes) {
    outgoing.set(node.id, []);
    undirected.set(node.id, []);
  }

  for (const edge of edges) {
    if (!validIds.has(edge.source) || !validIds.has(edge.target)) continue;
    if (edge.source === edge.target) continue;
    outgoing.get(edge.source)?.push(edge.target);
    undirected.get(edge.source)?.push(edge.target);
    undirected.get(edge.target)?.push(edge.source);
  }

  return { outgoing, undirected };
}

function nodesByKind(nodes: BoardNode[], kind: BoardComponentKind): BoardNode[] {
  return nodes.filter((n) => n.data.kind === kind);
}

/**
 * Pure 6-rule HLD design review engine.
 * Runs identically in the browser for live feedback and on the server for XP awards.
 */
export function reviewBoardDesign(graph: BoardGraph): DesignReviewResult {
  const archNodes = graph.nodes.filter((n) => n.data.kind !== "note");
  const nodeMap = new Map(archNodes.map((n) => [n.id, n]));
  const archEdges = graph.edges.filter((e) => nodeMap.has(e.source) && nodeMap.has(e.target));
  const { outgoing, undirected } = buildAdjacency(archNodes, archEdges);

  const rules: ReviewRuleResult[] = [];

  // Rule 1: All components connected
  if (archNodes.length === 0) {
    rules.push({
      id: "all_connected",
      title: "All components connected",
      status: "fail",
      message: "Add system components to the canvas to begin review.",
    });
  } else if (archNodes.length === 1) {
    rules.push({
      id: "all_connected",
      title: "All components connected",
      status: "fail",
      message: "Add at least one more component and connect them with an arrow.",
    });
  } else {
    const isolated = archNodes.filter((n) => (undirected.get(n.id)?.length ?? 0) === 0);
    if (isolated.length === 0) {
      rules.push({
        id: "all_connected",
        title: "All components connected",
        status: "pass",
        message: `All ${archNodes.length} components are connected.`,
      });
    } else {
      const names = isolated.map((n) => n.data.label).join(", ");
      rules.push({
        id: "all_connected",
        title: "All components connected",
        status: "fail",
        message: `Disconnected component(s): ${names}. Connect them with arrows.`,
      });
    }
  }

  // Rule 2: Client can reach a persistent data store (directed BFS)
  const clients = nodesByKind(archNodes, "client");
  const stores = archNodes.filter((n) => DATA_STORE_KINDS.has(n.data.kind));

  if (clients.length === 0 || stores.length === 0) {
    rules.push({
      id: "client_reaches_store",
      title: "Client reaches a data store",
      status: "fail",
      message: "Include at least one Client and one data store (SQL DB, NoSQL, or Blob Storage).",
    });
  } else {
    const visited = new Set<string>();
    const stack = clients.map((c) => c.id);
    let reachedStore = false;

    while (stack.length > 0 && !reachedStore) {
      const current = stack.pop()!;
      if (visited.has(current)) continue;
      visited.add(current);

      const node = nodeMap.get(current);
      if (node && DATA_STORE_KINDS.has(node.data.kind)) {
        reachedStore = true;
        break;
      }

      for (const nextId of outgoing.get(current) ?? []) {
        if (!visited.has(nextId)) stack.push(nextId);
      }
    }

    rules.push(
      reachedStore
        ? {
            id: "client_reaches_store",
            title: "Client reaches a data store",
            status: "pass",
            message: "Directed path exists from Client to a persistent data store.",
          }
        : {
            id: "client_reaches_store",
            title: "Client reaches a data store",
            status: "fail",
            message: "No directed arrow path goes from a Client to SQL DB, NoSQL, or Blob Storage.",
          }
    );
  }

  // Rule 3: Load balancer fans out to 2+ app servers
  const lbs = nodesByKind(archNodes, "load_balancer");
  if (lbs.length === 0) {
    rules.push({
      id: "lb_fans_out",
      title: "Load balancer fans out to 2+ app servers",
      status: "fail",
      message: "Add a Load Balancer and connect it to at least 2 App Servers.",
    });
  } else {
    const failingLb = lbs.find((lb) => {
      const targets = new Set(
        (outgoing.get(lb.id) ?? []).filter((tid) => nodeMap.get(tid)?.data.kind === "app_server")
      );
      return targets.size < 2;
    });

    rules.push(
      failingLb
        ? {
            id: "lb_fans_out",
            title: "Load balancer fans out to 2+ app servers",
            status: "fail",
            message: `"${failingLb.data.label}" must point to at least 2 distinct App Servers.`,
          }
        : {
            id: "lb_fans_out",
            title: "Load balancer fans out to 2+ app servers",
            status: "pass",
            message: "Every Load Balancer fans out to 2+ App Servers.",
          }
    );
  }

  // Rule 4: Cache next to app servers
  const caches = nodesByKind(archNodes, "cache");
  if (caches.length === 0) {
    rules.push({
      id: "cache_next_to_app",
      title: "Cache next to app servers",
      status: "fail",
      message: "Add a Cache node and connect it directly to an App Server.",
    });
  } else {
    const connectedCache = caches.some((cache) =>
      (undirected.get(cache.id) ?? []).some(
        (neighborId) => nodeMap.get(neighborId)?.data.kind === "app_server"
      )
    );

    rules.push(
      connectedCache
        ? {
            id: "cache_next_to_app",
            title: "Cache next to app servers",
            status: "pass",
            message: "Cache is placed adjacent to App Server(s).",
          }
        : {
            id: "cache_next_to_app",
            title: "Cache next to app servers",
            status: "fail",
            message: "Connect your Cache directly to at least one App Server.",
          }
    );
  }

  // Rule 5: Slow work goes app -> queue -> worker
  const appServers = nodesByKind(archNodes, "app_server");
  const queues = nodesByKind(archNodes, "queue");
  const workers = nodesByKind(archNodes, "worker");

  if (queues.length === 0 || workers.length === 0) {
    rules.push({
      id: "async_queue_worker",
      title: "Slow work goes App → Queue → Worker",
      status: "fail",
      message: "Add a Queue and a Worker connected as App Server → Queue → Worker.",
    });
  } else {
    const directBypass = appServers.some((app) =>
      (outgoing.get(app.id) ?? []).some(
        (targetId) => nodeMap.get(targetId)?.data.kind === "worker"
      )
    );

    const hasValidChain = appServers.some((app) =>
      (outgoing.get(app.id) ?? []).some((midId) => {
        if (nodeMap.get(midId)?.data.kind !== "queue") return false;
        return (outgoing.get(midId) ?? []).some(
          (endId) => nodeMap.get(endId)?.data.kind === "worker"
        );
      })
    );

    if (directBypass) {
      rules.push({
        id: "async_queue_worker",
        title: "Slow work goes App → Queue → Worker",
        status: "fail",
        message: "Remove direct App Server → Worker arrow and route jobs through a Queue.",
      });
    } else if (hasValidChain) {
      rules.push({
        id: "async_queue_worker",
        title: "Slow work goes App → Queue → Worker",
        status: "pass",
        message: "Background work flows asynchronously via App Server → Queue → Worker.",
      });
    } else {
      rules.push({
        id: "async_queue_worker",
        title: "Slow work goes App → Queue → Worker",
        status: "fail",
        message: "Connect App Server → Queue → Worker with directed arrows.",
      });
    }
  }

  // Rule 6: Data has a second copy or shard
  const primaryDbs = archNodes.filter((n) => PRIMARY_DB_KINDS.has(n.data.kind));
  if (primaryDbs.length === 0) {
    rules.push({
      id: "data_redundancy",
      title: "Data has a second copy or shard",
      status: "fail",
      message: "Add a SQL DB or NoSQL Store and configure replicas (≥ 2), shards (≥ 2), or a peer DB node.",
    });
  } else {
    const unprotected = primaryDbs.filter((db) => {
      const replicas = db.data.replicas ?? 1;
      const shards = db.data.shards ?? 1;
      if (replicas >= 2 || shards >= 2) return false;
      const hasPeerStore = (undirected.get(db.id) ?? []).some(
        (nid) => nodeMap.get(nid)?.data.kind === db.data.kind
      );
      return !hasPeerStore;
    });

    if (unprotected.length === 0) {
      rules.push({
        id: "data_redundancy",
        title: "Data has a second copy or shard",
        status: "pass",
        message: "All primary data stores are replicated, sharded, or paired with a peer copy.",
      });
    } else {
      const names = unprotected.map((n) => n.data.label).join(", ");
      rules.push({
        id: "data_redundancy",
        title: "Data has a second copy or shard",
        status: "fail",
        message: `Single point of failure: ${names}. Select it and set replicas ≥ 2, shards ≥ 2, or link a replica node.`,
      });
    }
  }

  const passedCount = rules.filter((r) => r.status === "pass").length;
  return {
    rules,
    passedCount,
    totalCount: rules.length,
    allPassed: passedCount === rules.length,
  };
}
