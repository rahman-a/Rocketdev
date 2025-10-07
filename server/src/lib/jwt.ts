import jwt from 'jsonwebtoken'
import { env } from '@src/config/env'
import { AuthenticationError } from '@src/errors'

export interface JwtPayload {
  userId: string
  iat?: number
  exp?: number
}

export interface TokenPair {
  access_token: string
  refresh_token: string
  expires_in: number
}

export class JwtService {
  private static readonly ACCESS_TOKEN_EXPIRY = '15m' // 15 minute
  private static readonly REFRESH_TOKEN_EXPIRY = '7d' // 7 days
  private static readonly ACCESS_SECRET = env.ACCESS_JWT_SECRET
  private static readonly REFRESH_SECRET = env.REFRESH_JWT_SECRET

  // Validate secrets on initialization
  private static validateSecrets() {
    if (!this.ACCESS_SECRET || this.ACCESS_SECRET.trim() === '') {
      throw new Error('ACCESS_JWT_SECRET is not defined or empty')
    }
    if (!this.REFRESH_SECRET || this.REFRESH_SECRET.trim() === '') {
      throw new Error('REFRESH_JWT_SECRET is not defined or empty')
    }
  }

  /**
   * Generate access token with short expiry
   */
  public static generateAccessToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): {
    access_token: string
    expires_in: number
  } {
    this.validateSecrets()
    return {
      access_token: jwt.sign(payload, this.ACCESS_SECRET, {
        expiresIn: this.ACCESS_TOKEN_EXPIRY,
        issuer: 'fos-api',
        audience: 'fos-client',
      }),
      expires_in: Math.floor(Date.now() + 60 * 1000), // 1 minute
    }
  }

  /**
   * Generate refresh token with long expiry
   */
  public static generateRefreshToken(
    payload: Omit<JwtPayload, 'iat' | 'exp'>
  ): { refresh_token: string; expires_in: number } {
    this.validateSecrets()
    return {
      refresh_token: jwt.sign(payload, this.REFRESH_SECRET, {
        expiresIn: this.REFRESH_TOKEN_EXPIRY,
        issuer: 'fos-api',
        audience: 'fos-client',
      }),
      expires_in: Math.floor(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now in seconds
    }
  }

  /**
   * Generate both access and refresh tokens
   */
  public static generateTokenPair(
    payload: Omit<JwtPayload, 'iat' | 'exp'>
  ): TokenPair {
    const { access_token, expires_in } = this.generateAccessToken(payload)
    const { refresh_token } = this.generateRefreshToken(payload)

    return {
      access_token,
      refresh_token,
      expires_in,
    }
  }

  /**
   * Verify and decode access token
   */
  public static verifyAccessToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, this.ACCESS_SECRET, {
        issuer: 'fos-api',
        audience: 'fos-client',
      }) as JwtPayload
    } catch (error) {
      throw new AuthenticationError('user.error.token_invalid_expired')
    }
  }

  /**
   * Verify and decode refresh token
   */
  public static verifyRefreshToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, this.REFRESH_SECRET, {
        issuer: 'fos-api',
        audience: 'fos-client',
      }) as JwtPayload
    } catch (error) {
      throw new AuthenticationError('user.error.token_invalid_expired')
    }
  }

  /**
   * Decode token without verification (for inspection)
   */
  public static decodeToken(token: string): JwtPayload | null {
    try {
      return jwt.decode(token) as JwtPayload
    } catch (error) {
      return null
    }
  }

  /**
   * Get token expiry time in milliseconds
   */
  public static getTokenExpiry(token: string): number | null {
    const decoded = this.decodeToken(token)
    return decoded?.exp ? decoded.exp * 1000 : null
  }

  /**
   * Check if token is expired
   */
  public static isTokenExpired(token: string): boolean {
    const expiry = this.getTokenExpiry(token)
    if (!expiry) return true
    return Date.now() >= expiry
  }
}

export default JwtService
