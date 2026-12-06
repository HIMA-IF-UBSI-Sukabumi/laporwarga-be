import z from "zod";

export const CreateCategorySchema = z.object({
  name: z.string({message: "Nama kategori harus diisi"}),
  slug: z.string({message: "Slug kategori harus diisi"}),
})

export type CreateCategoryDTO = z.infer<typeof CreateCategorySchema>;
