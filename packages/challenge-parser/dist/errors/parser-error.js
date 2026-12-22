export class ParserError extends Error {
    filePath;
    line;
    constructor(message, filePath, line, options) {
        super(`${filePath ? `${filePath}${line ? `:${line}` : ""}: ` : ""}${message}`, options);
        this.filePath = filePath;
        this.line = line;
        this.name = "ParserError";
    }
}
