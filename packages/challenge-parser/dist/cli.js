import { readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseChallenge } from "./parser/parse-challenge.js";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../practice-content/challenges");
async function countCases(files) {
    return files.reduce((total, file) => { try {
        const value = JSON.parse(file.content);
        return total + (Array.isArray(value) ? value.length : 1);
    }
    catch {
        return total + 1;
    } }, 0);
}
async function main() {
    const args = process.argv.slice(2);
    const all = args.includes("--all");
    const names = all ? (await readdir(root, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name) : args.filter((arg) => !arg.startsWith("--"));
    if (!names.length)
        throw new Error("Usage: npm run challenge:validate -- <challenge-slug> | --all");
    let failures = 0;
    for (const name of names) {
        console.log(`Validating challenge: ${name}`);
        try {
            const challenge = await parseChallenge(path.join(root, name));
            for (const label of ["challenge.mdx found", "Frontmatter validated", "project.json validated", "Project files resolved", "Public tests discovered", "Hidden tests discovered", "MDX compiled"])
                console.log(`[PASS] ${label}`);
            const [publicCases, hiddenCases] = await Promise.all([countCases(challenge.tests.public), countCases(challenge.tests.hidden)]);
            console.log(`\nChallenge is valid! (${challenge.files.length} project files, ${publicCases} public test cases, ${hiddenCases} hidden test cases)`);
        }
        catch (error) {
            failures += 1;
            console.error(`[FAIL] ${error instanceof Error ? error.message : String(error)}`);
        }
        if (names.length > 1)
            console.log("");
    }
    if (failures)
        process.exitCode = 1;
}
main().catch((error) => { console.error(error instanceof Error ? error.message : String(error)); process.exitCode = 1; });
