import { NextResponse } from "next/server";

const FAILURE_REASONS = [
  "Insufficient funds",
  "Card declined by issuer",
  "Do not honor",
  "Invalid card details",
];

interface IncomingBody {
  transactionId?: unknown;
  amount?: unknown;
  currency?: unknown;
}

export async function POST(req: Request) {
  let body: IncomingBody;
  try {
    body = (await req.json()) as IncomingBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const transactionId =
    typeof body.transactionId === "string" ? body.transactionId : null;
  if (!transactionId) {
    return NextResponse.json(
      { error: "transactionId is required" },
      { status: 400 },
    );
  }

  // Simulate processing latency (~2s) on the happy path.
  // The timeout branch sleeps long enough to trigger the client AbortController (6s).
  const roll = Math.random();

  if (roll < 0.6) {
    await sleep(2000, req.signal);
    return NextResponse.json({
      transactionId,
      status: "success",
    });
  }

  if (roll < 0.85) {
    await sleep(2000, req.signal);
    const reason =
      FAILURE_REASONS[Math.floor(Math.random() * FAILURE_REASONS.length)];
    return NextResponse.json({
      transactionId,
      status: "failed",
      reason,
    });
  }

  // Timeout simulation: respond after 8s. Client is expected to abort at 6s.
  await sleep(8000, req.signal);
  return NextResponse.json({
    transactionId,
    status: "success",
  });
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
