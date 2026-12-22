export class ParserError extends Error {
  constructor(message: string, public readonly filePath?: string, public readonly line?: number, options?: ErrorOptions) {
    super(`${filePath ? `${filePath}${line ? `:${line}` : ""}: ` : ""}${message}`, options);
    this.name = "ParserError";
  }
}
