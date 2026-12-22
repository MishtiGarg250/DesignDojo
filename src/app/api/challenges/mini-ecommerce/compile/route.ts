import { NextResponse } from "next/server";
import ts from "typescript";

const MAX_SOURCE_LENGTH = 100_000;

function compile(source: string, fileName: string): { output: string; error?: string } {
  if (/\bimport\s*(?:\(|["'])/.test(source)) {
    return { output: "", error: `${fileName} imports are not supported by the local test runner.` };
  }
  const result = ts.transpileModule(source, {
    fileName,
    reportDiagnostics: true,
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  const diagnostic = result.diagnostics?.find((item) => item.category === ts.DiagnosticCategory.Error);
  if (diagnostic) return { output: "", error: ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n") };
  return { output: result.outputText };
}

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 }); }

  if (typeof body !== "object" || body === null || !("cart" in body) || !("orders" in body)) {
    return NextResponse.json({ error: "Both cart and orders source files are required." }, { status: 400 });
  }
  const { cart, orders } = body as { cart: unknown; orders: unknown };
  if (typeof cart !== "string" || typeof orders !== "string") {
    return NextResponse.json({ error: "Source files must be strings." }, { status: 400 });
  }
  if (cart.length > MAX_SOURCE_LENGTH || orders.length > MAX_SOURCE_LENGTH) {
    return NextResponse.json({ error: "A source file exceeds the 100 KB runner limit." }, { status: 413 });
  }

  const compiledCart = compile(cart, "cart.ts");
  if (compiledCart.error) return NextResponse.json({ error: `cart.ts: ${compiledCart.error}` }, { status: 400 });
  const compiledOrders = compile(orders, "orders.ts");
  if (compiledOrders.error) return NextResponse.json({ error: `orders.ts: ${compiledOrders.error}` }, { status: 400 });
  return NextResponse.json({ cart: compiledCart.output, orders: compiledOrders.output });
}
