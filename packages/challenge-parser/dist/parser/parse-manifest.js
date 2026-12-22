import { manifestSchema } from "../validators/manifest.schema.js";
import { ParserError } from "../errors/parser-error.js";
export function parseManifest(source, filePath) {
    let data;
    try {
        data = JSON.parse(source);
    }
    catch (error) {
        throw new ParserError(`invalid JSON: ${error instanceof Error ? error.message : String(error)}`, filePath, undefined, { cause: error });
    }
    const result = manifestSchema.safeParse(data);
    if (!result.success)
        throw new ParserError(`invalid project manifest: ${result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`, filePath);
    return result.data;
}
