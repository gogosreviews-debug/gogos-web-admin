import { NextResponse } from "next/server";

type CreateWaiterBody = {
  fullName?: string;
  phone?: string;
};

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
  const sort = requestUrl.searchParams.get("sort");

  const endpointUrl = new URL(`${baseUrl.replace(/\/+$/, "")}/waiters`);
  endpointUrl.searchParams.set("page", page);
  endpointUrl.searchParams.set("per_page", perPage);
  if (sort) {
    endpointUrl.searchParams.set("sort", sort);
  }

  const authorizationHeader = request.headers.get("authorization");

  try {
    const response = await fetch(endpointUrl.toString(), {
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
        message: "Unable to reach waiter service.",
      },
      { status: 502 },
    );
  }
}

export async function POST(request: Request) {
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

  let body: CreateWaiterBody;

  try {
    body = (await request.json()) as CreateWaiterBody;
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid request body.",
      },
      { status: 400 },
    );
  }

  if (!body.fullName?.trim() || !body.phone?.trim()) {
    return NextResponse.json(
      {
        success: false,
        message: "fullName and phone are required.",
      },
      { status: 400 },
    );
  }

  const endpointUrl = `${baseUrl.replace(/\/+$/, "")}/waiters`;
  const authorizationHeader = request.headers.get("authorization");

  try {
    const response = await fetch(endpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authorizationHeader
          ? {
              Authorization: authorizationHeader,
            }
          : {}),
      },
      body: JSON.stringify({
        fullName: body.fullName.trim(),
        phone: body.phone.trim(),
      }),
      cache: "no-store",
    });

    const data = await response.json();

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
