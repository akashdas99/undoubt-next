import { httpStatus } from "@/shared/api/request";
import { questionTags } from "@/features/question/api/questionTags";
import { REVALIDATE_SECRET_HEADER } from "@workspace/constants";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.headers.get(REVALIDATE_SECRET_HEADER) !== secret) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: httpStatus.unauthorized }
    );
  }

  const { slug } = (await request.json()) as { slug?: unknown };
  if (typeof slug !== "string" || !slug) {
    return NextResponse.json(
      { error: "Invalid slug" },
      { status: httpStatus.badRequest }
    );
  }

  revalidateTag(questionTags.content(slug), { expire: 0 });
  revalidatePath(`/question/${slug}`);
  return NextResponse.json({ revalidated: true });
}
