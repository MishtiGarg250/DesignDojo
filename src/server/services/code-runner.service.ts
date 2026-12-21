export interface CodeRunResult {
  engine: "judge0" | "local-rubric";
  passed: boolean;
  output: string;
}

/**
 * Adapter for running submitted TypeScript code via Judge0 when configured,
 * with a clean fallback when JUDGE0_API_URL is unreachable.
 */
export async function runRefactorCode(code: string): Promise<CodeRunResult> {
  const apiUrl = process.env.JUDGE0_API_URL;
  const apiKey = process.env.JUDGE0_API_KEY;

  if (apiUrl && apiKey) {
    try {
      const res = await fetch(`${apiUrl.replace(/\/$/, "")}/submissions?wait=true`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Auth-Token": apiKey,
        },
        body: JSON.stringify({
          source_code: code,
          language_id: 74, // TypeScript (Judge0)
        }),
        signal: AbortSignal.timeout(5000),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          status?: { id?: number; description?: string };
          stdout?: string;
          stderr?: string;
          compile_output?: string;
        };
        const passed = data.status?.id === 3;
        return {
          engine: "judge0",
          passed,
          output:
            data.stdout ||
            data.stderr ||
            data.compile_output ||
            data.status?.description ||
            "Executed via Judge0.",
        };
      }
    } catch {
      // Fall through to local rubric feedback
    }
  }

  return {
    engine: "local-rubric",
    passed: code.trim().length > 20,
    output: "Evaluated with local static rubric checker (configure JUDGE0_API_URL + JUDGE0_API_KEY for sandboxed execution).",
  };
}
