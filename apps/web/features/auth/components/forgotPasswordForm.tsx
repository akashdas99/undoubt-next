"use client";
import { setFormErrors } from "@/shared/lib/setFormErrors";
import { useMutation } from "@tanstack/react-query";
import * as authApi from "@/features/auth/api/authApi";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { AuthHeading } from "@/features/auth/components/authHeading";
import { AuthSwitchLink } from "@/features/auth/components/authSwitchLink";
import { FormInput } from "@workspace/ui/components/formFields";
import { ForgotPasswordType } from "@/features/auth/types";
import { Button } from "@workspace/ui/components/button";
import { FieldError, FieldGroup } from "@workspace/ui/components/field";
import { ForgotPasswordSchema } from "@workspace/validations/auth";

export default function ForgotPasswordForm() {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ForgotPasswordType>({
    resolver: zodResolver(ForgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: authApi.forgotPassword,
    onError: (error) => setFormErrors(error, setError),
  });

  if (isSuccess) {
    return (
      <>
        <AuthHeading
          title="Check Your Email"
          description="If an account exists with that email, a password reset link has been sent."
        />
        <AuthSwitchLink to="/login" prompt="Ready to sign in?" />
      </>
    );
  }

  return (
    <>
      <AuthHeading
        title="Forgot Password"
        description="Enter your email address and we'll send you a link to reset your password."
      />
      <form
        id="forgot-password-form"
        onSubmit={handleSubmit((values) => mutate(values))}
      >
        <FieldGroup>
          <FormInput
            control={control}
            name="email"
            label="Email"
            placeholder="you@example.com"
            autoComplete="email"
          />
        </FieldGroup>
        <FieldError errors={[errors.root]} />
        <Button
          type="submit"
          size="lg"
          className="mt-sm w-full"
          loading={isPending}
        >
          Send Reset Link
        </Button>
      </form>
      <AuthSwitchLink to="/login" prompt="Remembered your password?" />
    </>
  );
}
