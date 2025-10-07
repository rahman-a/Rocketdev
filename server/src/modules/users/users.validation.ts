import z from 'zod'

export const CreateUserSchema = z.object({
  username: z.string({
    message: 'user.error.provide_your_username',
  }),
  email: z
    .string({
      message: 'user.error.provide_valid_email',
    })
    .email('user.error.provide_valid_email'),
  password: z
    .string({
      message: 'user.error.provide_valid_pass',
    })
    .regex(
      /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,10}$/,
      'auth.error.wrong_password_checker'
    ),
  phone: z.string({
    message: 'services.error.provide_your_mobile_number',
  }),
  full_name: z.string({
    message: 'user.error.provide_full_name',
  }),
})

export const UpdateUserProfileSchema = z.object({
  username: z.string().min(3).max(50).optional(),
  full_name: z.string().min(2).max(100).optional(),
  phone: z
    .string()
    .regex(/^(?:\+971|971)(?:50|55|56|58|52)\d{7}$/)
    .optional(),
  avatar: z.string().url().optional(),
})
