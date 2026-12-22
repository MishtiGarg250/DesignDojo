export declare class ParserError extends Error {
    readonly filePath?: string | undefined;
    readonly line?: number | undefined;
    constructor(message: string, filePath?: string | undefined, line?: number | undefined, options?: ErrorOptions);
}
