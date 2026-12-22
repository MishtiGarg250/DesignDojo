import { z } from "zod";
const safePath = z.string().min(1).refine((p) => !p.includes("\\") && !p.startsWith("/") && !/^[a-zA-Z]:/.test(p) && p.split("/").every((part) => part && part !== "." && part !== ".."), "must be a safe relative path");
const serviceSchema = z.object({ path: safePath, command: z.string().trim().min(1), port: z.number().int().min(1).max(65535) }).strict();
export const manifestSchema = z.object({
    id: z.string().min(1), version: z.string().regex(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, "must be a semantic version"), runtime: z.enum(["node", "browser", "python", "java", "dotnet"]), language: z.enum(["javascript", "typescript", "python", "java", "csharp", "go", "rust"]), framework: z.string().min(1).optional(),
    frontend: serviceSchema.optional(), backend: serviceSchema.optional(), database: z.object({ type: z.string().min(1) }).strict().optional(),
    tests: z.object({ publicPath: safePath, hiddenPath: safePath, command: z.string().trim().min(1), timeout: z.number().int().positive() }).strict(),
}).strict().refine((m) => Boolean(m.frontend || m.backend), "at least one project service is required");
