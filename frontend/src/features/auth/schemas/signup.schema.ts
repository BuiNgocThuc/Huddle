import { z } from 'zod';

export const signUpSchema = z
    .object({
        firstname: z.string().trim().min(1, 'Vui lòng nhập tên.'),
        lastname: z.string().trim().min(1, 'Vui lòng nhập họ.'),
        username: z
            .string()
            .trim()
            .min(1, 'Vui lòng nhập tên đăng nhập.')
            .toLowerCase(),
        email: z
            .string()
            .trim()
            .toLowerCase()
            .pipe(z.email('Email không hợp lệ.')),
        password: z
            .string()
            .min(8, 'Mật khẩu phải có ít nhất 8 ký tự.')
            .refine((value) => value.trim().length > 0, {
                message: 'Mật khẩu không được chỉ chứa khoảng trắng.',
            })
            .refine((value) => new TextEncoder().encode(value).length <= 72, {
                message: 'Mật khẩu không được vượt quá 72 byte UTF-8.',
            }),
        confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu.'),
    })
    .refine(({ password, confirmPassword }) => password === confirmPassword, {
        path: ['confirmPassword'],
        message: 'Mật khẩu xác nhận không khớp.',
    });

export type SignUpFormValues = z.infer<typeof signUpSchema>;