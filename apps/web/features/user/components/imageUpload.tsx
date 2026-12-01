"use client";

import { useInvalidateProfile } from "@/features/user/hooks/useProfile";
import { useMutation } from "@tanstack/react-query";
import { upload } from "@vercel/blob/client";
import { Loader2, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AvatarUploadPage() {
  const router = useRouter();
  const invalidateProfile = useInvalidateProfile();

  const { mutate, isPending, isError } = useMutation({
    mutationFn: (file: File) =>
      upload("public/" + file.name, file, {
        access: "public",
        handleUploadUrl: "/api/user/image",
      }),
    onSuccess: () => {
      router.refresh();
      invalidateProfile();
    },
  });

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) mutate(file);
  };
  return (
    <>
      <label
        role="button"
        htmlFor="uploadfile"
        className="absolute right-0 bottom-0 rounded-full bg-primary p-xxs"
      >
        {isPending ? (
          <Loader2 className="size-xs animate-spin" color="#ffffff" />
        ) : (
          <Pencil className="size-xs" color="#ffffff" />
        )}
      </label>
      <input
        id="uploadfile"
        type="file"
        hidden
        disabled={isPending}
        onChange={handleUpload}
      />
      {isError && (
        <p className="absolute top-full left-0 w-max text-xs text-destructive">
          Could not upload image.
        </p>
      )}
    </>
  );
}
