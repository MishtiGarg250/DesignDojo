# Challenge parser

`@designdojo/challenge-parser` converts a challenge directory into validated metadata, MDX source and compiled JSX, project files, and separate public and hidden test collections. Parsing never executes MDX or project commands.

## Authoring a challenge

Create `challenge.mdx` with YAML frontmatter (`id`, `slug`, `title`, `difficulty`, `category`, `estimatedTime`, and optional `tags`), and a `project.json` containing a semantic version, runtime, language, at least one service, and test configuration. Service and test paths must be safe relative paths inside the challenge directory. Store runnable learner files below the service paths, public tests below `tests.publicPath`, hidden tests below `tests.hiddenPath`, and any reference solution below `solution/`. The solution directory is never traversed.

The resolver rejects symlinks, traversal paths, and empty required directories. It skips `node_modules`, `.git`, `dist`, `build`, `.next`, and `coverage` directories. Frontmatter uses gray-matter; manifests and metadata use Zod; MDX is compiled with `@mdx-js/mdx` without evaluation. The frontend remains responsible for mapping approved MDX component names.

The Mini E-commerce workspace compiles the edited cart and order TypeScript files through a compile-only API endpoint, then runs its public cases in a browser worker with a two-second timeout. Challenge code is not executed on the application server. The current runner supports these two standalone modules and rejects module imports; extending it to arbitrary project commands requires a dedicated container runtime.

## Commands

From the repository root, run `npm run challenge:validate -- mini-ecommerce` or `npm run challenge:validate -- --all`. Build the package with `npm run challenge:build` and run its tests with `npm run test:challenge-parser`.
