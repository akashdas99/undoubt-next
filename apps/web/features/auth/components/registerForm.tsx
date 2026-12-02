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
import { RegisterType } from "@/features/auth/types";
import { Button } from "@workspace/ui/components/button";
import { FieldError, FieldGroup } from "@workspace/ui/components/field";
import { RegisterSchema } from "@workspace/validations/auth";
import { useRouter } from "next/navigation";

const RegisterForm: React.FC = () => {
  const router = useRouter();
  const invalidateProfile = useInvalidateProfile();
  const resetViewerQueries = useResetViewerQueries();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterType>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      name: "",
      email: "",
      userName: "",
      password: "",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: authApi.register,
    onSuccess: () => {
      resetViewerQueries();
      router.replace("/");
      router.refresh();
      invalidateProfile();
    },
    onError: (error) => setFormErrors(error, setError),
  });

  return (
    <>
      <AuthHeading title="Register Account" />
      <form
        id="register-form"
        onSubmit={handleSubmit((values) => mutate(values))}
      >
        <FieldGroup className="grid-cols-2 gap-x-sm md:grid">
          <FormInput
            control={control}
            name="name"
            label="Name"
            placeholder="Full name"
            autoComplete="name"
          />
          <FormInput
            control={control}
            name="userName"
            label="Username"
            placeholder="yourname"
            autoComplete="username"
          />
          <FormInput
            control={control}
            name="email"
            label="Email"
            placeholder="you@example.com"
            autoComplete="email"
            className="col-span-2"
          />
          <FormPassword
            control={control}
            name="password"
            label="Password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            className="col-span-2"
          />
        </FieldGroup>
        <FieldError errors={[errors.root]} />
        <Button
          type="submit"
          size="lg"
          className="col-span-2 mt-lg w-full justify-self-center"
          loading={isPending}
        >
          Create Account
        </Button>
      </form>
      <AuthSwitchLink to="/login" prompt="Already have an account?" />
    </>
  );
};

export default RegisterForm;
