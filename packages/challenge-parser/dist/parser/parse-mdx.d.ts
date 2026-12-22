import type { ChallengeMetadata } from "../types/index.js";
export declare function parseMdx(source: string, filePath: string): {
    metadata: ChallengeMetadata;
    content: string;
};
