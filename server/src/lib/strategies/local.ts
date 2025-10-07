import { PrismaClientValidationError } from '@prisma/client/runtime/library'
import { AuthenticationError, DatabaseError, ForbiddenError } from '@src/errors'
import bcrypt from 'bcrypt'
import { Strategy as LocalStrategy } from 'passport-local'
import passport from 'passport'
import usersRepository from '@src/modules/users/users.repo'

export async function authUser(email: string, password: string, done: any) {
  try {
    const user = await usersRepository.findUserWithRole({ email })

    if (!user) {
      throw new AuthenticationError('auth.error.email_pass_incorrect')
    }

    if (user.deleted_at) {
      throw new AuthenticationError('auth.error.email_pass_incorrect')
    }

    if (!user.is_active) {
      throw new ForbiddenError('auth.error.account_not_active')
    }
    if (!user.email_verified_at) {
      throw new ForbiddenError('auth.error.email_not_verified')
    }
    const isPasswordMatch = await bcrypt.compare(password, user.password)

    if (!isPasswordMatch) {
      throw new AuthenticationError('auth.error.email_pass_incorrect')
    }

    done(null, { id: user.id })
  } catch (error) {
    if (error instanceof PrismaClientValidationError) {
      throw new DatabaseError(error.message)
    }
    done(error, null)
  }
}

export default passport.use(
  new LocalStrategy({ usernameField: 'email' }, authUser)
)
