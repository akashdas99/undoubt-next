import { z } from "zod";

export const CategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Category name must be at least 2 characters." })
    .max(50, { message: "Category name cannot be more than 50 characters." })
    .refine((name) => !name.includes(","), {
      message: "Category name cannot contain commas.",
    }),
});
export type CategoryType = z.infer<typeof CategorySchema>;
