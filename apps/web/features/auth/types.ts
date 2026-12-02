export type {
  RegisterType,
  LoginType,
  ForgotPasswordType,
  ResetPasswordType,
} from "@workspace/validations/auth";

export type Viewer = {
  id: string;
  userName: string;
};
