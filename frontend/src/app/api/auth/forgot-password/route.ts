import { NextRequest, NextResponse } from "next/server";

const UPSTREAM = (
  process.env.API_URL_INTERNAL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000"
).replace(/\/$/, "");

async function proxyToDjango(path: string, req: NextRequest) {
  const body = await req.text();
  const res = await fetch(`${UPSTREAM}${path}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body,
    cache: "no-store",
  });
  const text = await res.text();
  return new NextResponse(text, {
    status: res.status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(req: NextRequest) {
  return proxyToDjango("/api/auth/forgot-password/", req);
}
