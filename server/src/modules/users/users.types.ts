import {
  Actions,
  Permission,
  Prisma,
  Resource,
  Role,
  User,
} from '@prisma/client'
import { RoleResponseDto } from '../authentication/auth.types'
import z from 'zod'
import { CreateUserSchema, UpdateUserProfileSchema } from './users.validation'

export type UserRole = Role
export type UserRolesNames = Role['name']
export type UserPermission = Permission
export type PermissionResource = Resource
export type PermissionActions = Actions
export type UserRoles = { [k in Uppercase<UserRole['name']>]: UserRole['name'] }
export type UserWithRole = User & {
  role: UserRole | null
}

export type RoleWithPermission = Prisma.RoleGetPayload<{
  select: {
    id: true
    name: true
    permissions: {
      select: {
        id: true
        resource: true
        actions: true
      }
    }
  }
}>
export type UserWithPermission = User & {
  role: RoleWithPermission | null
}

export type CreateUserDto = z.infer<typeof CreateUserSchema>
export type UpdateUserProfileDto = z.infer<typeof UpdateUserProfileSchema>

export interface UserResponseDto {
  id: string
  username: string
  email: string
  full_name: string | null
  avatar: string | null
  phone: string | null
  is_active: boolean
  email_verified: boolean
  phone_verified: boolean
  last_login: string | null
  role?: RoleResponseDto
  created_at?: string
  updated_at?: string
}

export interface UserProfileDto {
  id: string
  username: string
  email: string
  full_name: string | null
  avatar: string | null
  phone: string | null
  email_verified: boolean
  phone_verified: boolean
  last_login: string | null
  member_since: string
  role: RoleResponseDto | null
}

export interface UserListItemDto {
  id: string
  username: string
  email: string
  full_name: string | null
  avatar: string | null
  is_active: boolean
  email_verified: boolean
  role?: string | null
  last_login: string | null
  created_at: string
}

export interface PaginatedUsersDto {
  users: UserListItemDto[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export interface IUserMapper {
  /**
   * Maps a user entity to a complete user response DTO
   */
  toUserResponse(user: UserEntity): UserResponseDto

  /**
   * Maps a user entity to a user profile DTO
   */
  toUserProfile(user: UserEntity): UserProfileDto

  /**
   * Maps a user entity to a user list item DTO (for lists/tables)
   */
  toUserListItem(user: UserEntity): UserListItemDto

  /**
   * Maps an array of users with pagination metadata to a paginated response
   */
  toPaginatedUsers(
    users: any[],
    pagination: {
      page: number
      limit: number
      total: number
    }
  ): PaginatedUsersDto

  /**
   * Removes sensitive fields from user data (password, tokens, etc.)
   */
  sanitizeUser(
    user: any
  ): Omit<any, 'password' | 'reset_token' | 'email_verifaction_token'>

  /**
   * Maps CreateUserDto to Prisma create input format
   */
  toCreateUserInput(dto: CreateUserDto, hashedPassword: string): any

  /**
   * Maps UpdateUserProfileDto to Prisma update input format
   */
  toUpdateUserInput(dto: UpdateUserProfileDto): any

  /**
   * Maps an array of user entities to an array of user response DTOs
   */
  toUserResponseArray(users: any[]): UserResponseDto[]

  /**
   * Creates a minimal user response for public endpoints (limited data exposure)
   */
  toPublicUserResponse(user: any): {
    id: string
    username: string
    full_name: string | null
    avatar: string | null
    member_since: string
  }

  toSessionResponse(user: Express.User): {
    id: string
    username?: string
    full_name?: string | null
    email: string
    role: {
      id: string
      name: string
    }
  }

  /**
   * Extracts and validates search parameters from query object
   */
  extractSearchParams(query: any): {
    search?: string
    role?: string
    status?: 'active' | 'inactive'
    verified?: boolean
    page: number
    limit: number
    sortBy: string
    sortOrder: 'asc' | 'desc'
  }
}

export interface UserEntity extends User {}
