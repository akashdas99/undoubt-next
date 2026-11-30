import { apiRequest, httpMethod } from "@/lib/api/request";
import { getSession } from "@/features/auth/api/session";
import { userEndpoints } from "@/features/user/api/endpoints";
import { copy } from "@vercel/blob";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { INTERNAL_SECRET_HEADER } from "@workspace/constants";
import { NextResponse } from "next/server";
import path from "path";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        // Generate a client token for the browser to upload the file

        const session = await getSession();
        if (!session || !pathname.startsWith("public/"))
          throw new Error("Could not upload file");

        return {
          allowedContentTypes: ["image/*"],
          tokenPayload: JSON.stringify({
            userId: session.id,
          }),
          maximumSizeInBytes: 1024 * 1024,
          validUntil: Date.now() + 60 * 1000,
          allowOverwrite: true,
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        // Get notified of client upload completion
        if (!tokenPayload) throw new Error("Could not upload file");
        const userId = JSON.parse(tokenPayload)?.userId;
        if (typeof userId !== "string")
          throw new Error("Could not upload file");

        const secret = process.env.INTERNAL_API_SECRET;
        if (!secret) throw new Error("Could not upload file");

        const { error: userError } = await apiRequest(
          userEndpoints.byId(userId),
          { method: httpMethod.get }
        );
        if (userError) throw new Error("Could not save profile picture");

        const userPathName =
          "user/" + userId + "/" + uuidv4() + path.extname(blob?.pathname);

        const copiedBlog = await copy(blob?.url, userPathName, {
          access: "public",
        });
        const { error } = await apiRequest(
          userEndpoints.profilePicture(userId),
          {
            method: httpMethod.patch,
            headers: { [INTERNAL_SECRET_HEADER]: secret },
            body: { pathname: copiedBlog.pathname },
          }
        );
        if (error) throw new Error("Could not save profile picture");
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 } // The webhook will retry 5 times waiting for a 200
    );
  }
}
