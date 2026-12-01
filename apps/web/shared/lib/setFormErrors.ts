import { parseFormErrors } from "@/shared/api/formErrors";
import type { ApiResult } from "@/shared/api/request";
import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form";

export async function submitForm<T extends FieldValues>(
  send: () => Promise<ApiResult<unknown>>,
  setError: UseFormSetError<T>,
  onSuccess?: (response: unknown) => void | Promise<void>
) {
  const { response, error } = await send();
  if (error) {
    for (const [field, { message }] of Object.entries(parseFormErrors(error))) {
      setError(field as FieldPath<T> | "root", { message });
    }
    return;
  }
  await onSuccess?.(response);
}
