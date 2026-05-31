import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const baseUrl = process.env.BASE_URL;

  if (!baseUrl) {
    return NextResponse.json(
      { success: false, message: "Missing BASE_URL environment variable." },
      { status: 500 },
    );
  }

  const alertsUrl = `${baseUrl.replace(/\/+$/, "")}/alerts/pending`;
  const authorizationHeader = request.headers.get("authorization");

  try {
    const response = await fetch(alertsUrl, {
      method: "GET",
      headers: authorizationHeader
        ? { Authorization: authorizationHeader }
        : undefined,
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
