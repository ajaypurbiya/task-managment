import jwt, { JwtPayload, SignOptions, Secret } from 'jsonwebtoken';
import type { StringValue } from 'ms';

const ACCESS_TOKEN_SECRET: Secret = process.env['ACCESS_TOKEN_SECRET'] || 'default_access_secret';

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, ACCESS_TOKEN_SECRET) as JwtPayload;
};

export const signAccessToken = (payload: string | object | Buffer, expiresIn: string | number = '15m'): string => {
  const options: SignOptions = {
    expiresIn: expiresIn as unknown as StringValue | number,
  };
  return jwt.sign(payload, ACCESS_TOKEN_SECRET, options);
};
