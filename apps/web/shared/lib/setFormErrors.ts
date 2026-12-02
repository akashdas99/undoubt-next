import { parseFormErrors } from "@/shared/lib/parseFormErrors";
import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form";

export function setFormErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>
) {
  for (const [field, { message }] of Object.entries(parseFormErrors(error))) {
    setError(field as FieldPath<T> | "root", { message });
  }
}
