import { PrismaClient, User, Prisma, Roles, Role } from '@prisma/client'
import prisma from '@src/lib/prisma'
import { DatabaseError } from '@src/errors'
import { CreateUserDto, UserWithPermission } from './users.types'

type UserInclude = Prisma.UserInclude
type UserSelect = Prisma.UserSelect
type UserCreateInput = Prisma.UserCreateInput
type UserWhereInput = Prisma.UserWhereInput
type UserUpdateInput = Prisma.UserUpdateInput
type UserWhereUniqueInput = Prisma.UserWhereUniqueInput

export class UserRepository {
  constructor(private db: PrismaClient) {}

  // =================== CREATE OPERATIONS ===================
  public async create(
    data: UserCreateInput,
    include?: UserInclude,
    select?: UserSelect
  ): Promise<User> {
    if (include && select)
      throw new DatabaseError('Please either choose `select` or `include`.')
    return this.db.user.create({
      data,
      ...(include ? { include } : null),
      ...(select ? { select } : null),
    })
  }
  public async createMany(
    usersData: CreateUserDto[]
  ): Promise<Prisma.BatchPayload> {
    return this.db.user.createMany({
      data: usersData,
      skipDuplicates: true,
    })
  }

  // =================== READ OPERATIONS ===================
  public async findUnique(
    where: UserWhereUniqueInput,
    include?: UserInclude,
    select?: UserSelect
  ): Promise<User | null> {
    if (include && select)
      throw new DatabaseError('Please either choose `select` or `include`.')
    return this.db.user.findUnique({
      where,
      ...(include ? { include } : null),
      ...(select ? { select } : null),
    })
  }

  /**
   * Find multiple users by unique fields (e.g., email, username, id, phone).
   * Accepts an array of unique identifiers and returns all matching users.
   */
  public async findFirst(where: UserWhereUniqueInput): Promise<User | null> {
    // Build an OR query for all unique inputs
    return this.db.user.findFirst({
      where,
    })
  }

  public async findById(
    id: string,
    include?: UserInclude,
    select?: UserSelect
  ) {
    return this.findUnique({ id }, include, select)
  }

  public async findByEmail(
    email: string,
    include?: UserInclude,
    select?: UserSelect
  ): Promise<User | null> {
    return this.findUnique({ email }, include, select)
  }

  public async findByUsername(
    username: string,
    include?: UserInclude,
    select?: UserSelect
  ): Promise<User | null> {
    return this.findUnique({ username }, include, select)
  }

  public async findByPhone(
    phone: string,
    include?: UserInclude,
    select?: UserSelect
  ): Promise<User | null> {
    return this.findUnique({ phone }, include, select)
  }

  public async findByResetToken(token: string): Promise<User | null> {
    return this.db.user.findFirst({
      where: {
        reset_token: token,
        reset_token_expiry: { gt: new Date() },
        deleted_at: null,
      },
    })
  }

  public async findByEmailVerificationToken(
    token: string
  ): Promise<User | null> {
    return this.db.user.findFirst({
      where: {
        email_verifaction_token: token,
        email_verifaction_token_expiry: { gt: new Date() },
        deleted_at: null,
      },
    })
  }

  public async findMany(
    options: {
      skip?: number
      take?: number
      where?: UserWhereInput
      include?: UserInclude
      select?: UserSelect
      orderBy?: Prisma.UserOrderByWithRelationInput
    } = {}
  ): Promise<User[]> {
    const { skip, take, where = {}, include, select, orderBy } = options

    if (include && select)
      throw new DatabaseError('Please either choose `select` or `include`.')

    return this.db.user.findMany({
      skip,
      take,
      where: {
        ...where,
        deleted_at: null,
      },
      ...(include ? { include } : null),
      ...(select ? { select } : null),
      orderBy: orderBy || { created_at: 'desc' },
    })
  }

  public async count(where: UserWhereInput = {}): Promise<number> {
    return this.db.user.count({
      where: {
        ...where,
        deleted_at: null,
      },
    })
  }

  // =================== UPDATE OPERATIONS ===================

  public async update(
    id: string,
    data: UserUpdateInput,
    include?: UserInclude
  ): Promise<User> {
    return this.db.user.update({
      where: { id, deleted_at: null },
      data,
      include,
    })
  }

  public async updatePassword(
    id: string,
    hashedPassword: string
  ): Promise<User> {
    return this.update(id, { password: hashedPassword })
  }

  public async markEmailAsVerified(id: string): Promise<User> {
    return this.update(id, {
      email_verified_at: new Date(),
      email_verifaction_token: null,
      email_verifaction_token_expiry: null,
    })
  }

  public async markPhoneAsVerified(id: string): Promise<User> {
    return this.update(id, { phone_verified_at: new Date() })
  }

  public async setResetToken(
    id: string,
    token: string,
    expiryDate: Date
  ): Promise<User> {
    return this.update(id, {
      reset_token: token,
      reset_token_expiry: expiryDate,
    })
  }

  public async clearResetToken(id: string): Promise<User> {
    return this.update(id, {
      reset_token: null,
      reset_token_expiry: null,
    })
  }

  public async setEmailVerificationToken(
    id: string,
    token: string,
    expiryDate: Date
  ): Promise<User> {
    return this.update(id, {
      email_verifaction_token: token,
      email_verifaction_token_expiry: expiryDate,
    })
  }

  public async updateLastLogin(id: string): Promise<User> {
    return this.update(id, { last_login: new Date() })
  }

  public async activate(id: string): Promise<User> {
    return this.update(id, { is_active: true })
  }

  public async deactivate(id: string): Promise<User> {
    return this.update(id, { is_active: false })
  }

  // =================== DELETE OPERATIONS ===================

  public async softDelete(id: string): Promise<User> {
    return this.update(id, { deleted_at: new Date() })
  }

  public async restore(id: string): Promise<User> {
    return this.db.user.update({
      where: { id },
      data: { deleted_at: null },
    })
  }

  public async hardDelete(id: string): Promise<User> {
    return this.db.user.delete({
      where: { id },
    })
  }

  // =================== SEARCH & FILTER OPERATIONS ===================

  public async search(
    query: string,
    options: {
      skip?: number
      take?: number
      include?: UserInclude
    } = {}
  ): Promise<User[]> {
    const { skip, take, include } = options

    return this.db.user.findMany({
      where: {
        deleted_at: null,
        OR: [
          { username: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
          { phone: { contains: query, mode: 'insensitive' } },
          { full_name: { contains: query, mode: 'insensitive' } },
        ],
      },
      skip,
      take,
      include,
      orderBy: { created_at: 'desc' },
    })
  }

  public async findActive(
    options: {
      skip?: number
      take?: number
      include?: UserInclude
    } = {}
  ): Promise<User[]> {
    return this.findMany({
      ...options,
      where: { is_active: true },
    })
  }

  public async findInactive(
    options: {
      skip?: number
      take?: number
      include?: UserInclude
    } = {}
  ): Promise<User[]> {
    return this.findMany({
      ...options,
      where: { is_active: false },
    })
  }

  public async findVerified(
    options: {
      skip?: number
      take?: number
      include?: UserInclude
    } = {}
  ): Promise<User[]> {
    return this.findMany({
      ...options,
      where: {
        email_verified_at: { not: null },
      },
    })
  }

  public async findUnverified(
    options: {
      skip?: number
      take?: number
      include?: UserInclude
    } = {}
  ): Promise<User[]> {
    return this.findMany({
      ...options,
      where: {
        email_verified_at: null,
      },
    })
  }

  public async findByDateRange(
    startDate: Date,
    endDate: Date,
    options: {
      skip?: number
      take?: number
      include?: UserInclude
    } = {}
  ): Promise<User[]> {
    return this.findMany({
      ...options,
      where: {
        created_at: {
          gte: startDate,
          lte: endDate,
        },
      },
    })
  }

  public async findRecent(limit: number = 10): Promise<User[]> {
    return this.findMany({
      take: limit,
      orderBy: { created_at: 'desc' },
    })
  }

  // =================== ROLE & PERMISSIONS OPERATIONS ===================

  public async findUserWithRole(
    where: UserWhereUniqueInput
  ): Promise<UserWithPermission | null> {
    return await this.db.user.findUnique({
      where,
      include: {
        role: {
          select: {
            id: true,
            name: true,
            permissions: {
              select: {
                id: true,
                actions: true,
                resource: true,
              },
            },
          },
        },
      },
    })
  }

  public async assignRole(userId: string, roleId: string | undefined) {
    if (!roleId) return null
    return this.update(
      userId,
      { role: { connect: { id: roleId } } },
      {
        role: {
          select: {
            id: true,
            name: true,
            permissions: {
              select: {
                id: true,
                resource: true,
                actions: true,
              },
            },
          },
        },
      }
    )
  }
  public async findUsersByRole(
    roleName: string,
    options: {
      skip?: number
      take?: number
      include?: UserInclude
    } = {}
  ): Promise<User[]> {
    const { skip, take, include } = options

    return this.db.user.findMany({
      where: {
        deleted_at: null,
        role: { name: roleName as any },
      },
      skip,
      take,
      include,
      orderBy: { created_at: 'desc' },
    })
  }

  public async findRoleById(id: string): Promise<Role | null> {
    return this.db.role.findUnique({ where: { id } })
  }
  public async findRoleByName(role: Roles): Promise<Role | null> {
    return this.db.role.findUnique({ where: { name: role } })
  }
}

export default new UserRepository(prisma)
