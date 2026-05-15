import { NextResponse } from "next/server";
import { slugify } from "@/lib/utils";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { id?: string; topic?: string } | null;
  const id = body?.id?.trim();
  const topic = body?.topic?.trim() || "roast-arena";

  if (!id) {
    return NextResponse.json({ error: "Missing battle id." }, { status: 400 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const url = `${baseUrl}/?battle=${encodeURIComponent(id)}&slug=${slugify(topic)}`;

  return NextResponse.json({ url });
}
