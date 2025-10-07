import { Roles } from '@src/modules/auth/auth.repo'

export const DEV_ENV = ['development', 'local', 'test']

export const ROLES: { [key in Uppercase<Roles>]: Roles } = {
  USER: 'user',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
  DEVELOPER: 'developer',
}
