import { z } from "zod";
export const challengeMetadataSchema = z.object({
    id: z.string().min(1).regex(/^[a-z0-9][a-z0-9-]*$/), slug: z.string().min(1).regex(/^[a-z0-9][a-z0-9-]*$/), title: z.string().min(1),
    difficulty: z.enum(["beginner", "easy", "medium", "hard", "advanced"]), category: z.string().min(1), estimatedTime: z.number().positive(), tags: z.array(z.string().min(1)).default([]),
}).strict();
