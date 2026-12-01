"use client";

import { Field, FieldError, FieldLabel } from "@workspace/ui/components/field";
import { Control, Controller, FieldPath, FieldValues } from "react-hook-form";
import Editor from "./editor/editor";

type FormEditorProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label?: string;
  className?: string;
};

export function FormEditor<T extends FieldValues>({
  control,
  name,
  label,
  className,
}: FormEditorProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          {label && <FieldLabel htmlFor={field.name}>{label}</FieldLabel>}
          <Editor content={field.value || ""} onChange={field.onChange} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
