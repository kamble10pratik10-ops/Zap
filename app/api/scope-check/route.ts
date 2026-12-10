import { NextResponse } from "next/server";
import { AiServiceError, compareScopeWithMessage } from "@/lib/ai";
import { ScopeCheckRequestSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid JSON request body.",
      },
      { status: 400 }
    );
  }

  const parsed = ScopeCheckRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        success: false,
        error: firstIssue?.message || "Invalid scope check payload.",
      },
      { status: 400 }
    );
  }

  try {
    const result = await compareScopeWithMessage(parsed.data);
    return NextResponse.json(
      {
        success: true,
        data: result,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    if (error instanceof AiServiceError) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error:
          "An unexpected server error occurred while checking scope changes.",
      },
      { status: 500 }
    );
  }
}
