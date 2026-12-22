import { lstat, readFile, readdir, realpath } from "node:fs/promises";
import path from "node:path";
import { ParserError } from "../errors/parser-error.js";
import { ignoredDirectories, isWithin } from "../utils/file-utils.js";
export async function resolveProjectFiles(rootDirectory, relativeDirectory) {
    const root = await realpath(rootDirectory);
    const target = path.resolve(root, relativeDirectory);
    if (!isWithin(root, target))
        throw new ParserError(`path escapes challenge directory: ${relativeDirectory}`);
    const files = [];
    async function walk(directory) {
        const entries = await readdir(directory, { withFileTypes: true });
        entries.sort((a, b) => a.name.localeCompare(b.name));
        for (const entry of entries) {
            if (entry.isDirectory() && ignoredDirectories.has(entry.name))
                continue;
            const absolute = path.join(directory, entry.name);
            const stat = await lstat(absolute);
            if (stat.isSymbolicLink()) {
                const resolved = await realpath(absolute);
                if (!isWithin(root, resolved))
                    throw new ParserError(`symlink escapes challenge directory: ${path.relative(root, absolute)}`);
                throw new ParserError(`symlinks are not supported: ${path.relative(root, absolute)}`);
            }
            if (stat.isDirectory())
                await walk(absolute);
            else if (stat.isFile())
                files.push({ path: path.relative(root, absolute).split(path.sep).join("/"), content: await readFile(absolute, "utf8") });
        }
    }
    try {
        const stat = await lstat(target);
        if (!stat.isDirectory())
            throw new ParserError(`expected a directory: ${relativeDirectory}`);
        await walk(target);
    }
    catch (error) {
        if (error instanceof ParserError)
            throw error;
        if (error.code === "ENOENT")
            throw new ParserError(`required directory not found: ${relativeDirectory}`);
        throw error;
    }
    if (!files.length)
        throw new ParserError(`directory contains no files: ${relativeDirectory}`);
    return files;
}
