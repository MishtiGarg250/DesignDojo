import { compile } from "@mdx-js/mdx";
import { ParserError } from "../errors/parser-error.js";
export async function compileMdx(content, filePath) {
    try {
        return String(await compile(content, { jsx: true, outputFormat: "program", development: false }));
    }
    catch (error) {
        const pos = error.place?.start?.line;
        throw new ParserError(`MDX compilation failed: ${error instanceof Error ? error.message : String(error)}`, filePath, pos, { cause: error });
    }
}
