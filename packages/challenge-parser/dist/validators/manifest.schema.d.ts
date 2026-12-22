import { z } from "zod";
export declare const manifestSchema: z.ZodEffects<z.ZodObject<{
    id: z.ZodString;
    version: z.ZodString;
    runtime: z.ZodEnum<["node", "browser", "python", "java", "dotnet"]>;
    language: z.ZodEnum<["javascript", "typescript", "python", "java", "csharp", "go", "rust"]>;
    framework: z.ZodOptional<z.ZodString>;
    frontend: z.ZodOptional<z.ZodObject<{
        path: z.ZodEffects<z.ZodString, string, string>;
        command: z.ZodString;
        port: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        path: string;
        command: string;
        port: number;
    }, {
        path: string;
        command: string;
        port: number;
    }>>;
    backend: z.ZodOptional<z.ZodObject<{
        path: z.ZodEffects<z.ZodString, string, string>;
        command: z.ZodString;
        port: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        path: string;
        command: string;
        port: number;
    }, {
        path: string;
        command: string;
        port: number;
    }>>;
    database: z.ZodOptional<z.ZodObject<{
        type: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        type: string;
    }, {
        type: string;
    }>>;
    tests: z.ZodObject<{
        publicPath: z.ZodEffects<z.ZodString, string, string>;
        hiddenPath: z.ZodEffects<z.ZodString, string, string>;
        command: z.ZodString;
        timeout: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        command: string;
        publicPath: string;
        hiddenPath: string;
        timeout: number;
    }, {
        command: string;
        publicPath: string;
        hiddenPath: string;
        timeout: number;
    }>;
}, "strict", z.ZodTypeAny, {
    id: string;
    version: string;
    runtime: "node" | "browser" | "python" | "java" | "dotnet";
    language: "python" | "java" | "javascript" | "typescript" | "csharp" | "go" | "rust";
    tests: {
        command: string;
        publicPath: string;
        hiddenPath: string;
        timeout: number;
    };
    framework?: string | undefined;
    frontend?: {
        path: string;
        command: string;
        port: number;
    } | undefined;
    backend?: {
        path: string;
        command: string;
        port: number;
    } | undefined;
    database?: {
        type: string;
    } | undefined;
}, {
    id: string;
    version: string;
    runtime: "node" | "browser" | "python" | "java" | "dotnet";
    language: "python" | "java" | "javascript" | "typescript" | "csharp" | "go" | "rust";
    tests: {
        command: string;
        publicPath: string;
        hiddenPath: string;
        timeout: number;
    };
    framework?: string | undefined;
    frontend?: {
        path: string;
        command: string;
        port: number;
    } | undefined;
    backend?: {
        path: string;
        command: string;
        port: number;
    } | undefined;
    database?: {
        type: string;
    } | undefined;
}>, {
    id: string;
    version: string;
    runtime: "node" | "browser" | "python" | "java" | "dotnet";
    language: "python" | "java" | "javascript" | "typescript" | "csharp" | "go" | "rust";
    tests: {
        command: string;
        publicPath: string;
        hiddenPath: string;
        timeout: number;
    };
    framework?: string | undefined;
    frontend?: {
        path: string;
        command: string;
        port: number;
    } | undefined;
    backend?: {
        path: string;
        command: string;
        port: number;
    } | undefined;
    database?: {
        type: string;
    } | undefined;
}, {
    id: string;
    version: string;
    runtime: "node" | "browser" | "python" | "java" | "dotnet";
    language: "python" | "java" | "javascript" | "typescript" | "csharp" | "go" | "rust";
    tests: {
        command: string;
        publicPath: string;
        hiddenPath: string;
        timeout: number;
    };
    framework?: string | undefined;
    frontend?: {
        path: string;
        command: string;
        port: number;
    } | undefined;
    backend?: {
        path: string;
        command: string;
        port: number;
    } | undefined;
    database?: {
        type: string;
    } | undefined;
}>;
