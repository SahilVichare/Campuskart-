import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { isValidEmail, requireFields } from '../middleware/validate.js';
import {
  createUser,
  findUserByEmail,
  findUserById,
  formatUser,
  updateUserById,
} from '../models/userModel.js';

const SALT_ROUNDS = 10;

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

export const register = asyncHandler(async (req, res) => {
  requireFields(req.body, ['name', 'email', 'password', 'phone', 'degree', 'academicYear']);

  const { name, email, password, phone, college, degree, academicYear } = req.body;

  if (!isValidEmail(email)) {
    throw new AppError('Please provide a valid email address.', 400);
  }
  if (typeof password !== 'string' || password.length < 6) {
    throw new AppError('Password must be at least 6 characters long.', 400);
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await createUser({
    name,
    email,
    passwordHash,
    phone,
    college,
    degree,
    academicYear,
  });

  const token = signToken(user);
  res.status(201).json({
    success: true,
    token,
    user,
  });
});

export const login = asyncHandler(async (req, res) => {
  requireFields(req.body, ['email', 'password']);

  const { email, password } = req.body;
  if (!isValidEmail(email)) {
    throw new AppError('Please provide a valid email address.', 400);
  }

  const rawUser = await findUserByEmail(email);
  if (!rawUser) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await bcrypt.compare(password, rawUser.password_hash);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const user = formatUser(rawUser);
  const token = signToken(user);

  res.json({
    success: true,
    token,
    user,
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await findUserById(req.user.id);
  if (!user) {
    throw new AppError('User account not found.', 404);
  }
  res.json({ success: true, user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, college, degree, academicYear } = req.body;
  const user = await updateUserById(req.user.id, {
    name,
    phone,
    college,
    degree,
    academicYear,
  });
  res.json({ success: true, user });
});

export const addAddress = asyncHandler(async (req, res) => {
  requireFields(req.body, ['label', 'line1', 'city', 'pincode']);
  const user = await findUserById(req.user.id);
  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  const newAddress = {
    id: `addr-${Date.now()}`,
    label: String(req.body.label).trim(),
    line1: String(req.body.line1).trim(),
    city: String(req.body.city).trim(),
    pincode: String(req.body.pincode).trim(),
  };

  const updated = await updateUserById(req.user.id, {
    savedAddresses: [...user.savedAddresses, newAddress],
  });

  res.status(201).json({ success: true, user: updated });
});
