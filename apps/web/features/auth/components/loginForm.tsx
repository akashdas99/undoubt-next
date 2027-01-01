"use client";
import { setFormErrors } from "@/shared/lib/setFormErrors";
import { useMutation } from "@tanstack/react-query";
import * as authApi from "@/features/auth/api/authApi";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { AuthHeading } from "@/features/auth/components/authHeading";
import { AuthSwitchLink } from "@/features/auth/components/authSwitchLink";
import { FormInput, FormPassword } from "@workspace/ui/components/formFields";
import { useInvalidateProfile } from "@/features/user/hooks/useProfile";
import { useResetViewerQueries } from "@/shared/cache/useResetViewerQueries";
import { LoginType } from "@/features/auth/types";
import { Button } from "@workspace/ui/components/button";
import { FieldError, FieldGroup } from "@workspace/ui/components/field";
import { LoginSchema } from "@workspace/validations/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const invalidateProfile = useInvalidateProfile();
  const resetViewerQueries = useResetViewerQueries();

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<LoginType>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSuccess = () => {
    resetViewerQueries();
    router.replace("/");
    router.refresh();
    invalidateProfile();
  };

  const onError = (error: unknown) => setFormErrors(error, setError);

  const login = useMutation({
    mutationFn: (values: LoginType) => authApi.login(values),
    onSuccess,
    onError,
  });

  const guestLogin = useMutation({
    mutationFn: () => authApi.loginAsGuest(),
    onSuccess,
    onError,
  });

  const isPending = login.isPending || guestLogin.isPending;

  return (
    <>
      <AuthHeading
        title="Welcome Back"
        description="Continue exploring answers, discussions, and solutions."
      />
      <form
        id="login-form"
        onSubmit={handleSubmit((values) => login.mutate(values))}
      >
        <FieldGroup>
          <FormInput
            control={control}
            name="email"
            label="Email"
            placeholder="you@example.com"
            autoComplete="email"
          />
          <FormPassword
            control={control}
            name="password"
            label="Password"
            placeholder="Your password"
            autoComplete="current-password"
          />
        </FieldGroup>
        <div className="mt-sm flex justify-end">
          <Link
            href="/forgot-password"
            className="text-sm text-primary hover:underline"
          >
            Forgot Password?
          </Link>
        </div>
        <FieldError errors={[errors.root]} />
        <div className="mt-lg flex flex-col gap-sm">
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={login.isPending}
            disabled={isPending}
          >
            Login
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() => {
              clearErrors();
              guestLogin.mutate();
            }}
            loading={guestLogin.isPending}
            disabled={isPending}
          >
            Explore as Guest
          </Button>
        </div>
      </form>
      <AuthSwitchLink to="/register" prompt="New to Undoubt?" />
    </>
  );
}
