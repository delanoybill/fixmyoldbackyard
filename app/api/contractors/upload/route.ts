import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { UPLOAD_LIMITS } from "@/lib/contractor-program";

// Issues short-lived upload tokens so the browser can send photos straight to Vercel Blob
// (avoids the 4.5 MB request limit on server functions).
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.startsWith("contractor-uploads/")) throw new Error("Bad upload path");
        return {
          allowedContentTypes: UPLOAD_LIMITS.types,
          maximumSizeInBytes: UPLOAD_LIMITS.maxBytes,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(json);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
