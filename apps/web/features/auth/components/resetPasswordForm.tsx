"use client";
import { setFormErrors } from "@/shared/lib/setFormErrors";
import { useMutation } from "@tanstack/react-query";
import * as authApi from "@/features/auth/api/authApi";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { AuthHeading } from "@/features/auth/components/authHeading";
import { AuthSwitchLink } from "@/features/auth/components/authSwitchLink";
import { FormPassword } from "@workspace/ui/components/formFields";
import { ResetPasswordType } from "@/features/auth/types";
import { Button } from "@workspace/ui/components/button";
import { FieldError, FieldGroup } from "@workspace/ui/components/field";
import { ResetPasswordSchema } from "@workspace/validations/auth";
import { useRouter } from "next/navigation";

interface ResetPasswordFormProps {
  token: string;
}

export default function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordType>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: {
      token,
      password: "",
      confirmPassword: "",
    },
  });

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: authApi.resetPassword,
    onError: (error) => setFormErrors(error, setError),
  });

  if (isSuccess) {
    return (
      <>
        <AuthHeading
          title="Password Reset Successful"
          description="Your password has been reset successfully. You can now log in with your new password."
        />
        <Button
          onClick={() => router.push("/login")}
          size="lg"
          className="w-full"
          type="button"
        >
          Go to Login
        </Button>
      </>
    );
  }

  return (
    <>
      <AuthHeading
        title="Reset Password"
        description="Enter your new password below."
      />
      <form
        id="reset-password-form"
        onSubmit={handleSubmit((values) => mutate(values))}
      >
        <FieldGroup>
          <FormPassword
            control={control}
            name="password"
            label="New Password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
          <FormPassword
            control={control}
            name="confirmPassword"
            label="Confirm Password"
            placeholder="Repeat your password"
            autoComplete="new-password"
          />
        </FieldGroup>
        <FieldError errors={[errors.root, errors.token]} />
        <Button
          type="submit"
          size="lg"
          className="mt-sm w-full"
          loading={isPending}
        >
          Reset Password
        </Button>
      </form>
      <AuthSwitchLink to="/login" prompt="Remembered your password?" />
    </>
  );
}
