import { NextResponse } from "next/server";
import { analyzeProjectRequest, AiServiceError } from "@/lib/ai";
import { AnalyzeRequestSchema } from "@/lib/schemas";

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

  const parsedRequest = AnalyzeRequestSchema.safeParse(body);
  if (!parsedRequest.success) {
    const firstIssue = parsedRequest.error.issues[0];
    return NextResponse.json(
      {
        success: false,
        error: firstIssue?.message || "Invalid project request input.",
      },
      { status: 400 }
    );
  }

  try {
    const analysis = await analyzeProjectRequest(
      parsedRequest.data.requestText,
      parsedRequest.data.outputLanguage
    );
    return NextResponse.json(
      {
        success: true,
        data: analysis,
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
        error: "An unexpected server error occurred while analysing the request.",
      },
      { status: 500 }
    );
  }
}
