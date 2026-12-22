export interface ChallengeMetadata {
    id: string;
    slug: string;
    title: string;
    difficulty: "beginner" | "easy" | "medium" | "hard" | "advanced";
    category: string;
    estimatedTime: number;
    tags: string[];
}
export interface ProjectFile {
    path: string;
    content: string;
}
export interface ProjectManifest {
    id: string;
    version: string;
    runtime: string;
    language: string;
    framework?: string;
    frontend?: {
        path: string;
        command: string;
        port: number;
    };
    backend?: {
        path: string;
        command: string;
        port: number;
    };
    database?: {
        type: string;
    };
    tests: {
        publicPath: string;
        hiddenPath: string;
        command: string;
        timeout: number;
    };
}
export interface Challenge {
    metadata: ChallengeMetadata;
    content: string;
    compiledContent: string;
    project: ProjectManifest;
    files: ProjectFile[];
    tests: {
        public: ProjectFile[];
        hidden: ProjectFile[];
    };
}
