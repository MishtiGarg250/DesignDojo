"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ChevronDown, ChevronRight, Clock3, Code2, FileCode2, FlaskConical, Folder, LoaderCircle, Play, RotateCcw, Save, Terminal, X } from "lucide-react";
import type { ChallengeMetadata, ProjectFile } from "../../../packages/challenge-parser/src/types/index.js";

interface WorkspaceChallenge { metadata: ChallengeMetadata; content: string; files: ProjectFile[]; publicTests: ProjectFile[] }
type TestCase = { id: string; description: string; target: "cart" | "orders"; operation: string; args: Record<string, unknown>; expected: unknown };
type TestResult = { id: string; description: string; passed: boolean; details?: string };
interface FileTreeFolder { name: string; path: string; folders: FileTreeFolder[]; files: ProjectFile[] }

function makeFileTree(files: ProjectFile[]): FileTreeFolder[] {
  const roots: FileTreeFolder[] = [];
  for (const file of files) {
    const segments = file.path.split("/");
    let currentFolders = roots;
    let current: FileTreeFolder | undefined;
    for (const [index, segment] of segments.slice(0, -1).entries()) {
      current = currentFolders.find((folder) => folder.name === segment);
      if (!current) {
        current = { name: segment, path: segments.slice(0, index + 1).join("/"), folders: [], files: [] };
        currentFolders.push(current);
      }
      currentFolders = current.folders;
    }
    current?.files.push(file);
  }
  const sort = (folders: FileTreeFolder[]) => { folders.sort((a, b) => a.name.localeCompare(b.name)); for (const folder of folders) { folder.files.sort((a, b) => a.path.localeCompare(b.path)); sort(folder.folders); } };
  sort(roots);
  return roots;
}

function FileTree({ folder, expanded, activeFile, onToggle, onSelect }: { folder: FileTreeFolder; expanded: Record<string, boolean>; activeFile: string; onToggle: (path: string) => void; onSelect: (file: ProjectFile) => void }) {
  return <div><button onClick={() => onToggle(folder.path)} className="flex w-full items-center gap-1.5 px-2 py-1.5 text-left text-[11px] font-medium text-white/65 hover:bg-white/5">{expanded[folder.path] ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}<Folder className="h-3.5 w-3.5 text-[#d0f2ff]" /><span className="truncate">{folder.name}</span></button>{expanded[folder.path] && <div className="ml-3 border-l border-white/[0.06] pl-1">{folder.folders.map((child) => <FileTree key={child.path} folder={child} expanded={expanded} activeFile={activeFile} onToggle={onToggle} onSelect={onSelect} />)}{folder.files.map((file) => <button key={file.path} onClick={() => onSelect(file)} title={file.path} className={`flex w-full items-center gap-2 truncate py-1.5 pl-2 pr-2 text-left font-mono text-[10px] ${activeFile === file.path ? "rounded-md bg-[#d0f2ff]/15 text-[#d0f2ff]" : "text-white/45 hover:bg-white/5 hover:text-white/75"}`}><FileCode2 className="h-3 w-3 shrink-0" />{file.path.split("/").at(-1)}</button>)}</div>}</div>;
}

function getTestCases(files: ProjectFile[]): TestCase[] {
  return files.flatMap((file) => {
    try { const parsed: unknown = JSON.parse(file.content); return Array.isArray(parsed) ? parsed.filter((item): item is TestCase => typeof item === "object" && item !== null && "id" in item && "description" in item && "target" in item && "operation" in item && "args" in item && "expected" in item) : []; }
    catch { return []; }
  });
}

async function executePublicTests(cartSource: string, ordersSource: string, cases: TestCase[]): Promise<TestResult[]> {
  const response = await fetch("/api/challenges/mini-ecommerce/compile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cart: cartSource, orders: ordersSource }),
  });
  const compiled: { cart?: string; orders?: string; error?: string } = await response.json();
  if (!response.ok || !compiled.cart || !compiled.orders) throw new Error(compiled.error ?? "Could not compile the edited files.");
  const workerCode = `
    self.fetch = () => Promise.reject(new Error("Network access is disabled in the challenge runner."));
    self.XMLHttpRequest = undefined; self.WebSocket = undefined; self.EventSource = undefined; self.importScripts = undefined;
    self.onmessage = async ({ data }) => {
      const urls = [];
      try {
        const load = (source) => { const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" })); urls.push(url); return import(url); };
        const [cart, orders] = await Promise.all([load(data.cart), load(data.orders)]);
        const stable = (value) => Array.isArray(value) ? value.map(stable) : value && typeof value === "object" ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, stable(value[key])])) : value;
        const results = data.cases.map((test) => {
          try {
            const api = test.target === "cart" ? cart : orders;
            if (typeof api[test.operation] !== "function") throw new Error("Expected function was not found in the edited source.");
            const actual = api[test.operation](...Object.values(test.args));
            const passed = JSON.stringify(stable(actual)) === JSON.stringify(stable(test.expected));
            return { id: test.id, description: test.description, passed, details: passed ? "Passed" : "Expected " + JSON.stringify(test.expected) + " but received " + JSON.stringify(actual) };
          } catch (error) { return { id: test.id, description: test.description, passed: false, details: error instanceof Error ? error.message : String(error) }; }
        });
        self.postMessage({ results });
      } catch (error) { self.postMessage({ error: error instanceof Error ? error.message : String(error) }); }
      finally { urls.forEach((url) => URL.revokeObjectURL(url)); }
    };
  `;
  const workerUrl = URL.createObjectURL(new Blob([workerCode], { type: "text/javascript" }));
  const worker = new Worker(workerUrl);
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => { worker.terminate(); URL.revokeObjectURL(workerUrl); reject(new Error("Test run timed out after 2 seconds.")); }, 2000);
    worker.onmessage = (event: MessageEvent<{ results?: TestResult[]; error?: string }>) => {
      window.clearTimeout(timeout);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      if (event.data.error) reject(new Error(event.data.error));
      else resolve(event.data.results ?? []);
    };
    worker.onerror = (event) => {
      window.clearTimeout(timeout);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      reject(new Error(event.message || "The browser worker failed."));
    };
    worker.postMessage({ cart: compiled.cart, orders: compiled.orders, cases });
  });
}

function ChallengeBrief({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: { type: "heading" | "paragraph" | "list" | "hint"; text: string; level?: number }[] = [];
  let list: string[] = [];
  const flush = () => { if (list.length) { blocks.push({ type: "list", text: list.join("\n") }); list = []; } };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (line.startsWith("- ")) { list.push(line.slice(2)); continue; }
    flush();
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    const hint = /^<Hint\s+title="([^"]+)">(.*)<\/Hint>$/.exec(line);
    if (heading) blocks.push({ type: "heading", text: heading[2] ?? "", level: heading[1]?.length ?? 1 });
    else if (hint) blocks.push({ type: "hint", text: `${hint[1]}|${hint[2]}` });
    else blocks.push({ type: "paragraph", text: line });
  }
  flush();
  return <div className="space-y-4">{blocks.map((block, index) => block.type === "heading" ? block.level === 1 ? <h2 key={index} className="text-2xl font-semibold tracking-tight">{block.text}</h2> : <h3 key={index} className="pt-2 text-sm font-bold">{block.text}</h3> : block.type === "list" ? <ul key={index} className="space-y-2">{block.text.split("\n").map((item) => <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-[#141413]/75"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#141413]/45" />{item}</li>)}</ul> : block.type === "hint" ? <aside key={index} className="rounded-xl border border-[#141413]/10 bg-[#d0f2ff]/60 p-4"><p className="text-xs font-bold">💡 {block.text.split("|")[0]}</p><p className="mt-1.5 text-sm leading-relaxed text-[#141413]/70">{block.text.split("|")[1]}</p></aside> : <p key={index} className="text-sm leading-relaxed text-[#141413]/70">{block.text}</p>)}</div>;
}

const syntaxToken = /(\/\/.*|\/\*.*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:export|import|from|const|let|var|function|return|if|else|async|await|type|interface|new|default|throw|try|catch|class|extends|as|typeof|true|false|null|undefined)\b|\b\d+(?:\.\d+)?\b)/g;
const syntaxKeywords = new Set(["export", "import", "from", "const", "let", "var", "function", "return", "if", "else", "async", "await", "type", "interface", "new", "default", "throw", "try", "catch", "class", "extends", "as", "typeof"]);

function HighlightedCode({ value }: { value: string }) {
  return <>{value.split("\n").map((line, lineIndex) => <span className="block min-h-[22px] whitespace-pre" key={lineIndex}>{line ? line.split(syntaxToken).map((part, partIndex) => {
    if (part.startsWith("//") || part.startsWith("/*")) return <span className="text-[#8f9b83]" key={partIndex}>{part}</span>;
    if (/^(?:"|'|`)/.test(part)) return <span className="text-[#e9bd91]" key={partIndex}>{part}</span>;
    if (/^\d/.test(part)) return <span className="text-[#9bd7e8]" key={partIndex}>{part}</span>;
    if (syntaxKeywords.has(part)) return <span className="text-[#d5a9fa]" key={partIndex}>{part}</span>;
    if (["true", "false", "null", "undefined"].includes(part)) return <span className="text-[#91cbe0]" key={partIndex}>{part}</span>;
    return <span key={partIndex}>{part}</span>;
  }) : " "}</span>)}</>;
}

function CodeEditor({ filePath, value, onChange }: { filePath: string; value: string; onChange: (value: string) => void }) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  function syncScroll() {
    const editor = textareaRef.current;
    if (!editor) return;
    if (highlightRef.current) highlightRef.current.style.transform = `translate(${-editor.scrollLeft}px, ${-editor.scrollTop}px)`;
    if (gutterRef.current) gutterRef.current.style.transform = `translateY(${-editor.scrollTop}px)`;
  }
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    const editor = event.currentTarget;
    if (event.key === "Tab") {
      event.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      const nextValue = `${value.slice(0, start)}  ${value.slice(end)}`;
      onChange(nextValue);
      requestAnimationFrame(() => { editor.selectionStart = editor.selectionEnd = start + 2; });
    }
    if (event.key === "Enter") {
      const beforeCursor = value.slice(0, editor.selectionStart);
      const currentLine = beforeCursor.split("\n").at(-1) ?? "";
      const indent = /^\s*/.exec(currentLine)?.[0] ?? "";
      if (indent) {
        event.preventDefault();
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        const addition = `\n${indent}`;
        onChange(`${value.slice(0, start)}${addition}${value.slice(end)}`);
        requestAnimationFrame(() => { editor.selectionStart = editor.selectionEnd = start + addition.length; });
      }
    }
  }
  return <div className="relative min-h-0 flex-1 overflow-hidden bg-[#171816]">
    <pre ref={highlightRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 m-0 min-w-full whitespace-pre pb-6 pl-12 pr-6 pt-4 font-mono text-[13px] leading-[22px] text-[#d9ded8]"><HighlightedCode value={value} /></pre>
    <div ref={gutterRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 w-10 select-none pt-4 text-right font-mono text-[12px] leading-[22px] text-white/25">{value.split("\n").map((_, index) => <div className="min-h-[22px]" key={index}>{index + 1}</div>)}</div>
    <textarea ref={textareaRef} aria-label={`Edit ${filePath}`} spellCheck={false} value={value} onScroll={syncScroll} onKeyDown={handleKeyDown} onChange={(event) => onChange(event.target.value)} className="no-scrollbar absolute inset-0 h-full w-full resize-none overflow-auto border-0 bg-transparent py-4 pl-12 pr-6 font-mono text-[13px] leading-[22px] text-transparent caret-[#c3f2d0] selection:bg-[#d0f2ff]/25 outline-none focus:ring-0" style={{ WebkitTextFillColor: "transparent", tabSize: 2 }} />
  </div>;
}

export default function ChallengeWorkspace({ challenge }: { challenge: WorkspaceChallenge }) {
  const initialFile = challenge.files.find((file) => file.path.endsWith("cart.ts")) ?? challenge.files[0];
  const [activeFile, setActiveFile] = useState(initialFile?.path ?? "");
  const [contents, setContents] = useState<Record<string, string>>(() => Object.fromEntries(challenge.files.map((file) => [file.path, file.content])));
  const [leftTab, setLeftTab] = useState<"brief" | "tests">("brief");
  const [testOutput, setTestOutput] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[] | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [saved, setSaved] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ project: true, "project/client": true, "project/client/src": true, "project/server": true, "project/server/src": true });
  const [openTabs, setOpenTabs] = useState<string[]>(initialFile ? [initialFile.path] : []);
  const storageKey = `designdojo-challenge-${challenge.metadata.slug}`;
  useEffect(() => {
    document.body.classList.add("challenge-fullscreen");
    const stored = window.localStorage.getItem(storageKey);
    if (stored) {
      try {
        const parsed: unknown = JSON.parse(stored);
        if (typeof parsed === "object" && parsed !== null) setContents((current) => ({ ...current, ...parsed as Record<string, string> }));
      } catch { window.localStorage.removeItem(storageKey); }
    }
    return () => document.body.classList.remove("challenge-fullscreen");
  }, [storageKey]);
  const tests = useMemo(() => getTestCases(challenge.publicTests), [challenge.publicTests]);
  const fileTree = useMemo(() => makeFileTree(challenge.files), [challenge.files]);

  function toggleFolder(folder: string) { setExpanded((current) => ({ ...current, [folder]: !current[folder] })); }
  function openFile(file: ProjectFile) { setActiveFile(file.path); setOpenTabs((current) => current.includes(file.path) ? current : [...current, file.path]); }
  function closeTab(filePath: string) {
    setOpenTabs((current) => {
      const next = current.filter((path) => path !== filePath);
      if (activeFile === filePath) setActiveFile(next.at(-1) ?? "");
      return next;
    });
  }
  function onSave() { window.localStorage.setItem(storageKey, JSON.stringify(contents)); setSaved(true); window.setTimeout(() => setSaved(false), 1800); }
  async function runTests() {
    setTestOutput(true);
    setIsRunning(true);
    setTestResults(null);
    try {
      const results = await executePublicTests(contents["project/client/src/cart.ts"] ?? "", contents["project/server/src/orders.ts"] ?? "", tests);
      setTestResults(results);
    } catch (error) {
      setTestResults([{ id: "runner-error", description: "Runner error", passed: false, details: error instanceof Error ? error.message : String(error) }]);
    } finally { setIsRunning(false); }
  }

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#fff7f0]">
      <div className="shrink-0 border-b border-[#141413]/10 bg-white">
        <div className="mx-auto flex w-full items-center justify-between gap-3 px-3 py-2 sm:px-5">
          <div className="flex min-w-0 items-center gap-3"><Link href="/designdojo/challenges" aria-label="Back to challenges" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#141413]/15 hover:bg-[#ffecdb]"><ArrowLeft className="h-4 w-4" /></Link><div className="min-w-0"><div className="flex items-center gap-2 text-[11px] font-medium text-[#141413]/45"><span>Challenges</span><span>/</span><span className="truncate">{challenge.metadata.slug}</span></div><h1 className="truncate text-sm font-bold sm:text-base">{challenge.metadata.title}</h1></div></div>
          <div className="flex items-center gap-2"><span className="hidden items-center gap-1.5 text-xs text-[#141413]/50 sm:inline-flex"><Clock3 className="h-3.5 w-3.5" />{challenge.metadata.estimatedTime} min</span><button onClick={onSave} className="inline-flex items-center gap-1.5 rounded-lg border border-[#141413]/15 bg-white px-3 py-2 text-xs font-semibold hover:bg-[#fff7f0]">{saved ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Save className="h-3.5 w-3.5" />}{saved ? "Saved" : "Save"}</button><button onClick={() => void runTests()} disabled={isRunning} className="dd-btn-dark inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold disabled:cursor-wait disabled:opacity-60"><Play className="h-3.5 w-3.5 fill-current" />{isRunning ? "Running…" : "Run tests"}</button></div>
        </div>
      </div>

      <div className="mx-auto grid min-h-0 w-full max-w-[1800px] flex-1 grid-rows-[minmax(200px,43dvh)_minmax(0,1fr)] gap-3 p-3 sm:p-4 lg:grid-rows-1 lg:grid-cols-[minmax(0,1fr)_minmax(270px,340px)]">
        <section className="order-2 flex min-h-0 flex-col overflow-hidden rounded-2xl border border-[#141413]/15 bg-[#171816] shadow-[0_12px_34px_rgba(20,20,19,0.16)] lg:order-1">
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 bg-[#20221f] px-3"><div className="flex items-center gap-2"><Code2 className="h-4 w-4 text-[#c3f2d0]" /><span className="text-xs font-semibold text-white/85">Code workspace</span><span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/45">Read · edit</span></div><button onClick={() => { setContents(Object.fromEntries(challenge.files.map((file) => [file.path, file.content]))); window.localStorage.removeItem(storageKey); setTestOutput(false); }} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[10px] font-medium text-white/50 hover:bg-white/10 hover:text-white"><RotateCcw className="h-3 w-3" />Reset files</button></div>
          <div className="grid min-h-0 flex-1 grid-cols-[125px_minmax(0,1fr)] sm:grid-cols-[185px_minmax(0,1fr)]">
            <aside className="no-scrollbar overflow-y-auto border-r border-white/10 bg-[#1d1f1c] py-3"><div className="flex items-center justify-between px-3 pb-3 text-[9px] font-bold uppercase tracking-[0.13em] text-white/35"><span className="flex items-center gap-1.5"><Folder className="h-3 w-3" />Explorer</span><span className="font-mono text-[8px]">{challenge.files.length} files</span></div>{fileTree.map((folder) => <FileTree key={folder.path} folder={folder} expanded={expanded} activeFile={activeFile} onToggle={toggleFolder} onSelect={openFile} />)}</aside>
            <div className="flex min-h-0 min-w-0 flex-col"><div className="no-scrollbar flex h-10 shrink-0 items-stretch overflow-x-auto border-b border-white/10 bg-[#20221f]">{openTabs.map((tab) => { const file = challenge.files.find((candidate) => candidate.path === tab); if (!file) return null; const selected = activeFile === tab; return <div key={tab} className={`group flex shrink-0 items-center border-r border-white/[0.06] ${selected ? "border-t-2 border-t-[#c3f2d0] bg-[#171816]" : "border-t-2 border-t-transparent"}`}><button onClick={() => setActiveFile(tab)} className={`flex h-full items-center gap-2 pl-3 pr-1.5 font-mono text-[10px] ${selected ? "text-white/85" : "text-white/40 hover:text-white/65"}`}><FileCode2 className="h-3 w-3 text-[#d0f2ff]" />{file.path.split("/").at(-1)}</button><button onClick={() => closeTab(tab)} aria-label={`Close ${file.path}`} className="mr-2 rounded p-1 text-white/25 opacity-60 hover:bg-white/10 hover:text-white group-hover:opacity-100"><X className="h-3 w-3" /></button></div>; })}</div><div className="flex h-8 shrink-0 items-center gap-2 border-b border-white/[0.06] bg-[#171816] px-3"><span className="truncate font-mono text-[9px] text-white/35">{activeFile.split("/").join(" › ")}</span><span className="ml-auto rounded bg-white/5 px-1.5 py-0.5 font-mono text-[8px] uppercase text-white/35">{activeFile.endsWith(".tsx") ? "TypeScript React" : activeFile.endsWith(".json") ? "JSON" : "TypeScript"}</span></div><CodeEditor filePath={activeFile} value={contents[activeFile] ?? ""} onChange={(value) => setContents((current) => ({ ...current, [activeFile]: value }))} /></div>
          </div>
          <div className="shrink-0 border-t border-white/10 bg-[#111210]"><div className="flex h-9 items-center gap-2 px-3"><Terminal className="h-3.5 w-3.5 text-[#c3f2d0]" /><span className="text-[10px] font-semibold text-white/65">Output</span><span className="ml-auto rounded-full bg-[#ffecdb]/10 px-2 py-0.5 text-[9px] text-white/40">Isolated browser worker · 2s timeout</span></div><div className="no-scrollbar max-h-36 min-h-[52px] overflow-y-auto border-t border-white/5 px-3 py-2 font-mono text-[10px] leading-relaxed text-white/55">{testOutput ? isRunning ? <p className="text-[#d0f2ff]">Running {tests.length} public tests…</p> : testResults ? <div className="space-y-1.5"><p className="mb-2 text-white/70">{testResults.filter((result) => result.passed).length}/{testResults.length} passed</p>{testResults.map((result) => <div key={result.id} className="flex items-start gap-2"><span className={result.passed ? "text-[#8be0a4]" : "text-[#ff9f96]"}>{result.passed ? "✓" : "×"}</span><div><p className={result.passed ? "text-white/70" : "text-[#ffb8ae]"}>{result.description}</p>{!result.passed && result.details && <p className="mt-0.5 break-words text-white/40">{result.details}</p>}</div></div>)}</div> : <p>Preparing test run…</p> : <p><span className="text-[#c3f2d0]">ready</span> · Select a file to inspect or edit.</p>}</div></div>
        </section>

        <section className="order-1 flex max-h-[43dvh] min-h-[200px] flex-col overflow-hidden rounded-2xl border border-[#141413]/12 bg-white shadow-sm lg:order-2 lg:max-h-none lg:min-h-0">
          <div className="flex border-b border-[#141413]/10 px-3 pt-3"><button onClick={() => setLeftTab("brief")} className={`rounded-t-lg px-3 py-2 text-xs font-semibold ${leftTab === "brief" ? "border border-b-0 border-[#141413]/10 bg-white" : "text-[#141413]/50"}`}>Challenge brief</button><button onClick={() => setLeftTab("tests")} className={`inline-flex items-center gap-1.5 rounded-t-lg px-3 py-2 text-xs font-semibold ${leftTab === "tests" ? "border border-b-0 border-[#141413]/10 bg-white" : "text-[#141413]/50"}`}><FlaskConical className="h-3.5 w-3.5" />Public tests <span className="rounded-full bg-[#ffecdb] px-1.5 text-[10px]">{tests.length}</span></button></div>
          <div className="no-scrollbar flex-1 overflow-y-auto p-5 sm:p-6">{leftTab === "brief" ? <><div className="mb-5 flex flex-wrap gap-2"><span className="rounded-full bg-[#eed1ff] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide">{challenge.metadata.difficulty}</span><span className="rounded-full bg-[#c3f2d0] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide">{challenge.metadata.category}</span></div><ChallengeBrief content={challenge.content} /><div className="mt-6 border-t border-[#141413]/10 pt-4"><p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#141413]/45">Topics</p><div className="mt-2 flex flex-wrap gap-1.5">{challenge.metadata.tags.map((tag) => <span key={tag} className="rounded-md bg-[#fff7f0] px-2 py-1 font-mono text-[10px] text-[#141413]/65">{tag}</span>)}</div></div></> : <div><h2 className="font-semibold">Visible test cases</h2><p className="mt-1 text-xs leading-relaxed text-[#141413]/55">Use these cases to understand expected behavior. Hidden evaluation cases are kept private.</p>{isRunning && <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#d0f2ff] bg-[#d0f2ff]/45 px-3 py-2.5 text-xs font-semibold text-[#141413]/75"><LoaderCircle className="h-4 w-4 animate-spin" /><span>Running public tests…</span><span className="ml-auto h-1.5 w-12 overflow-hidden rounded-full bg-[#141413]/10"><span className="block h-full w-1/2 animate-pulse rounded-full bg-[#141413]/50" /></span></div>}<div className="mt-5 space-y-2">{tests.map((test, index) => { const result = testResults?.find((item) => item.id === test.id); return <div key={test.id} className={`flex gap-3 rounded-xl border p-3 ${result ? result.passed ? "border-emerald-200 bg-emerald-50/70" : "border-rose-200 bg-rose-50/70" : "border-[#141413]/10 bg-[#fffdfa]"}`}><span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${result ? result.passed ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700" : "bg-[#d0f2ff]"}`}>{isRunning ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : result ? result.passed ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" /> : String(index + 1).padStart(2, "0")}</span><div className="min-w-0"><p className="text-xs font-semibold">{test.description}</p><p className="mt-1 font-mono text-[10px] text-[#141413]/40">{test.id}</p>{result && !result.passed && result.details && <p className="mt-1 break-words text-[10px] leading-relaxed text-rose-700">{result.details}</p>}</div></div>; })}</div></div>}</div>
          <div className="border-t border-[#141413]/10 bg-[#fffdfa] px-5 py-3 text-[10px] leading-relaxed text-[#141413]/45">Your saved edits are stored only in this browser. They are not submitted or synced.</div>
        </section>

      </div>
    </div>
  );
}
