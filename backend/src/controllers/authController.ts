import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../db'; // This path is now correct
import { randomUUID, createHash } from 'crypto';
import createHttpError from 'http-errors';

interface JwtPayload {
  userId: string;
  jti: string;
}

const generateAccessToken = (userId: string) => {
  const secret = process.env['JWT_ACCESS_SECRET'];
  if (!secret) {
    throw createHttpError(500, 'JWT Access Secret is not defined.');
  }
  return jwt.sign({ userId }, secret, { expiresIn: '15m' });
};

const generateRefreshToken = (userId: string, jti: string) => {
  const secret = process.env['JWT_REFRESH_SECRET'];
  if (!secret) {
    throw createHttpError(500, 'JWT Refresh Secret is not defined.');
  }
  return jwt.sign({ userId, jti }, secret, { expiresIn: '7d' });
};

const addRefreshTokenToWhitelist = ({
  jti,
  refreshToken,
  userId,
}: { jti: string; refreshToken: string; userId: string }) => {
  const hashedToken = createHash('sha256').update(refreshToken).digest('hex');
  return prisma.refreshToken.create({
    data: {
      id: jti,
      hashedToken: hashedToken,
      userId,
    },
  });
};

export const register = async (req: Request, res: Response, next: NextFunction) => {
  const { email, password, name } = req.body;

  if (!email || !password) {
    return next(createHttpError(400, 'Email and password are required'));
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return next(createHttpError(409, 'User with this email already exists.'));
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name },
    });

    const jti = randomUUID();
    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id, jti);

    await addRefreshTokenToWhitelist({ jti, refreshToken, userId: user.id });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(201).json({
      accessToken,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(createHttpError(400, 'Email and password are required'));
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return next(createHttpError(401, 'Invalid credentials'));
    }

    const jti = randomUUID();
    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id, jti);

    await addRefreshTokenToWhitelist({ jti, refreshToken, userId: user.id });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      accessToken,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  const { refreshToken } = req.cookies;
  if (!refreshToken) {
    return next(createHttpError(401, 'No refresh token provided'));
  }

  const secret = process.env['JWT_REFRESH_SECRET'];
  if (!secret) {
    return next(createHttpError(500, 'JWT Refresh Secret is not defined.'));
  }

  try {
    const payload = jwt.verify(refreshToken, secret) as JwtPayload;
    const savedToken = await prisma.refreshToken.findUnique({
      where: { id: payload.jti },
    });

    if (!savedToken || savedToken.revoked) {
      return next(createHttpError(401, 'Unauthorized'));
    }

    // Hash the incoming token and compare it to the stored hash for added security.
    const hashedToken = createHash('sha256').update(refreshToken).digest('hex');
    if (hashedToken !== savedToken.hashedToken) {
      return next(createHttpError(401, 'Unauthorized'));
    }

    const accessToken = generateAccessToken(payload.userId);
    res.json({ accessToken });
  } catch (error) {
    next(createHttpError(401, 'Unauthorized'));
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
      return res.sendStatus(204); // No content
    }

    const secret = process.env['JWT_REFRESH_SECRET'];
    if (!secret) {
      return next(createHttpError(500, 'JWT Refresh Secret is not defined.'));
    }

    const payload = jwt.verify(refreshToken, secret) as JwtPayload;

    await prisma.refreshToken.updateMany({
      where: { id: payload.jti },
      data: { revoked: true },
    });

    res.clearCookie('refreshToken');
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    next(createHttpError(401, 'Unauthorized'));
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(createHttpError(401, 'Not authorized'));
  }
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, name: true },
    });
    if (!user) {
      return next(createHttpError(404, 'User not found'));
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
};
