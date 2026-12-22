import path from "node:path";
export function isWithin(root, candidate) { const relative = path.relative(root, candidate); return relative === "" || (!relative.startsWith(`..${path.sep}`) && relative !== ".." && !path.isAbsolute(relative)); }
export const ignoredDirectories = new Set(["node_modules", ".git", "dist", "build", ".next", "coverage"]);
