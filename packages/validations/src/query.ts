import { z } from "zod";

export const booleanQuery = z
  .enum(["true", "false"])
  .transform((value) => value === "true");
