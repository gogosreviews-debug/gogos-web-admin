import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const baseUrl = process.env.BASE_URL;

  if (!baseUrl) {
    return NextResponse.json(
      {
        success: false,
        message: "Missing BASE_URL environment variable.",
      },
      { status: 500 },
    );
  }

  const requestUrl = new URL(request.url);
  const page = requestUrl.searchParams.get("page") ?? "1";
  const perPage = requestUrl.searchParams.get("per_page") ?? "10";
  const sort = requestUrl.searchParams.get("sort") ?? "-1";

  const reviewsUrl = `${baseUrl.replace(/\/+$/, "")}/reviews?page=${encodeURIComponent(page)}&per_page=${encodeURIComponent(perPage)}&sort=${encodeURIComponent(sort)}`;
  const authorizationHeader = request.headers.get("authorization");

  try {
    const response = await fetch(reviewsUrl, {
      method: "GET",
      headers: authorizationHeader
        ? {
            Authorization: authorizationHeader,
          }
        : undefined,
      cache: "no-store",
    });

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to reach review service.",
      },
      { status: 502 },
    );
  }
}
