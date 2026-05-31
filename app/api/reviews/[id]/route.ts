import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function getRequestHeaders(request: Request) {
  const authorizationHeader = request.headers.get("authorization");

  return authorizationHeader
    ? {
        Authorization: authorizationHeader,
      }
    : undefined;
}

function buildReviewUrl(baseUrl: string, id: string) {
  return `${baseUrl.replace(/\/+$/, "")}/reviews/${encodeURIComponent(id)}`;
}

export async function GET(request: Request, context: RouteContext) {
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

  const { id } = await context.params;
  const reviewUrl = buildReviewUrl(baseUrl, id);

  try {
    const response = await fetch(reviewUrl, {
      method: "GET",
      headers: getRequestHeaders(request),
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

export async function DELETE(request: Request, context: RouteContext) {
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

  const { id } = await context.params;
  const reviewUrl = buildReviewUrl(baseUrl, id);

  try {
    const response = await fetch(reviewUrl, {
      method: "DELETE",
      headers: getRequestHeaders(request),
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
