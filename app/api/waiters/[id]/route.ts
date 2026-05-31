import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

type WaiterUpdateBody = {
  fullName?: string;
  phone?: string;
};

function getRequestHeaders(request: Request) {
  const authorizationHeader = request.headers.get("authorization");

  return authorizationHeader
    ? {
        Authorization: authorizationHeader,
      }
    : undefined;
}

function buildWaiterUrl(baseUrl: string, id: string) {
  return `${baseUrl.replace(/\/+$/, "")}/waiters/${encodeURIComponent(id)}`;
}

function parseResponseData(rawData: unknown) {
  if (rawData && typeof rawData === "object") {
    return rawData;
  }

  return {
    success: false,
    message: "Invalid response from waiter service.",
  };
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

  try {
    const response = await fetch(buildWaiterUrl(baseUrl, id), {
      method: "GET",
      headers: getRequestHeaders(request),
      cache: "no-store",
    });

    const data = parseResponseData(await response.json());

    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to reach waiter service.",
      },
      { status: 502 },
    );
  }
}

export async function PUT(request: Request, context: RouteContext) {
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

  let body: WaiterUpdateBody;

  try {
    body = (await request.json()) as WaiterUpdateBody;
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid request body.",
      },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(buildWaiterUrl(baseUrl, id), {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(getRequestHeaders(request) ?? {}),
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = parseResponseData(await response.json());

    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to reach waiter service.",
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

  try {
    const response = await fetch(buildWaiterUrl(baseUrl, id), {
      method: "DELETE",
      headers: getRequestHeaders(request),
      cache: "no-store",
    });

    const data = parseResponseData(await response.json());

    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to reach waiter service.",
      },
      { status: 502 },
    );
  }
}
