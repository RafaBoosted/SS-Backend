// src/common/types/jwt-payload.type.ts
export interface JwtPayload {
  sub: string;       // userId
  tenantId: string;
  role: string;
  username: string;
}

export interface RequestWithUser extends Request {
  user: JwtPayload;
}
