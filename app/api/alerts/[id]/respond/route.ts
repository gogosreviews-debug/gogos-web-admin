import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const baseUrl = process.env.BASE_URL;

  if (!baseUrl) {
    return NextResponse.json(
      { success: false, message: "Missing BASE_URL environment variable." },
      { status: 500 },
    );
  }

  const { id } = await context.params;
  const respondUrl = `${baseUrl.replace(/\/+$/, "")}/alerts/${encodeURIComponent(id)}/respond`;
  const authorizationHeader = request.headers.get("authorization");

  try {
    const response = await fetch(respondUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authorizationHeader ? { Authorization: authorizationHeader } : {}),
      },
      body: JSON.stringify({ responseMessage: "Got it" }),
      cache: "no-store",
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to reach alerts service." },
      { status: 502 },
    );
  }
}
