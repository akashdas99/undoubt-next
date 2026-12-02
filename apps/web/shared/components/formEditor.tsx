"use client";

import { Field, FieldError, FieldLabel } from "@workspace/ui/components/field";
import { useId } from "react";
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
  const id = useId();
  const labelId = `${id}-label`;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          {label && (
            <FieldLabel
              id={labelId}
              onClick={() => document.getElementById(id)?.focus()}
            >
              {label}
            </FieldLabel>
          )}
          <Editor
            id={id}
            labelledBy={label ? labelId : undefined}
            content={field.value || ""}
            onChangeAction={field.onChange}
            onBlurAction={field.onBlur}
            inputRefAction={field.ref}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
