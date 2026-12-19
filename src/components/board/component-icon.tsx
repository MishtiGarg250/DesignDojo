import {
  Cloud,
  Cpu,
  Database,
  Globe,
  HardDrive,
  Layers,
  ListOrdered,
  Monitor,
  Network,
  Shield,
  StickyNote,
  Zap,
} from "lucide-react";
import type { BoardComponentKind } from "@/domain/board/types";

export function ComponentIcon({
  kind,
  className = "h-4 w-4",
}: {
  kind: BoardComponentKind;
  className?: string;
}) {
  switch (kind) {
    case "client":
      return <Monitor className={className} aria-hidden="true" />;
    case "cdn":
      return <Globe className={className} aria-hidden="true" />;
    case "load_balancer":
      return <Network className={className} aria-hidden="true" />;
    case "api_gateway":
      return <Shield className={className} aria-hidden="true" />;
    case "app_server":
      return <Cpu className={className} aria-hidden="true" />;
    case "worker":
      return <Zap className={className} aria-hidden="true" />;
    case "cache":
      return <Layers className={className} aria-hidden="true" />;
    case "sql_db":
      return <Database className={className} aria-hidden="true" />;
    case "nosql_store":
      return <HardDrive className={className} aria-hidden="true" />;
    case "blob_storage":
      return <Cloud className={className} aria-hidden="true" />;
    case "queue":
      return <ListOrdered className={className} aria-hidden="true" />;
    case "note":
      return <StickyNote className={className} aria-hidden="true" />;
  }
}

export function getComponentBadgeClasses(kind: BoardComponentKind): string {
  switch (kind) {
    case "client":
      return "bg-sky-500/15 text-sky-600 dark:text-sky-400";
    case "cdn":
    case "load_balancer":
    case "api_gateway":
      return "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400";
    case "app_server":
    case "worker":
      return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400";
    case "cache":
      return "bg-rose-500/15 text-rose-600 dark:text-rose-400";
    case "sql_db":
    case "nosql_store":
    case "blob_storage":
      return "bg-amber-500/15 text-amber-600 dark:text-amber-400";
    case "queue":
      return "bg-purple-500/15 text-purple-600 dark:text-purple-400";
    case "note":
      return "bg-yellow-500/20 text-yellow-700 dark:text-yellow-300";
  }
}
