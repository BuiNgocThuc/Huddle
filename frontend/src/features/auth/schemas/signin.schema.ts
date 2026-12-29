import { z } from 'zod';

export const signInSchema = z
    .object({
        username: z
            .string()
            .trim()
            .min(1, 'Vui lòng nhập tên đăng nhập.')
            .toLowerCase(),
        password: z.string().refine((value) => value.trim().length > 0, {
            message: 'Vui lòng nhập mật khẩu.',
        }),
    });

export type SignInFormValues = z.infer<typeof signInSchema>;
