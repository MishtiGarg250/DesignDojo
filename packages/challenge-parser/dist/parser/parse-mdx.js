import matter from "gray-matter";
import { challengeMetadataSchema } from "../validators/challenge.schema.js";
import { ParserError } from "../errors/parser-error.js";
export function parseMdx(source, filePath) {
    let parsed;
    try {
        parsed = matter(source);
    }
    catch (error) {
        throw new ParserError(`invalid YAML frontmatter: ${error instanceof Error ? error.message : String(error)}`, filePath, undefined, { cause: error });
    }
    if (!parsed.matter?.trim())
        throw new ParserError("missing YAML frontmatter", filePath, 1);
    const result = challengeMetadataSchema.safeParse(parsed.data);
    if (!result.success)
        throw new ParserError(`invalid challenge metadata: ${result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`, filePath, 2);
    return { metadata: result.data, content: parsed.content.trim() };
}
