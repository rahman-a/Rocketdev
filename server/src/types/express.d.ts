declare namespace Express {
  export interface User {
    id: string
    username?: string
    name?: string | null
    email: string
    role: {
      id: string
      name: string
      permissions: {
        id: string
        resource: string
        actions: string[]
      }[]
    }
  }
}
