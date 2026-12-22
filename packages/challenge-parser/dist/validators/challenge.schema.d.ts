import { z } from "zod";
export declare const challengeMetadataSchema: z.ZodObject<{
    id: z.ZodString;
    slug: z.ZodString;
    title: z.ZodString;
    difficulty: z.ZodEnum<["beginner", "easy", "medium", "hard", "advanced"]>;
    category: z.ZodString;
    estimatedTime: z.ZodNumber;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strict", z.ZodTypeAny, {
    id: string;
    slug: string;
    title: string;
    difficulty: "beginner" | "easy" | "medium" | "hard" | "advanced";
    category: string;
    estimatedTime: number;
    tags: string[];
}, {
    id: string;
    slug: string;
    title: string;
    difficulty: "beginner" | "easy" | "medium" | "hard" | "advanced";
    category: string;
    estimatedTime: number;
    tags?: string[] | undefined;
}>;
