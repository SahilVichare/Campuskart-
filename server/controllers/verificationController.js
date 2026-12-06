import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { requireFields } from '../middleware/validate.js';
import { findUserById } from '../models/userModel.js';
import {
  getVerificationById,
  getVerificationByUserId,
  listAllVerifications,
  reviewVerificationRequest,
  submitVerificationRequest,
} from '../models/verificationModel.js';

export const submitVerification = asyncHandler(async (req, res) => {
  requireFields(req.body, ['fullName', 'degree', 'academicYear']);

  const documentName = req.file?.originalname || req.body.documentName;
  if (!documentName) {
    throw new AppError('Please upload your college ID document.', 400);
  }

  const request = await submitVerificationRequest({
    userId: req.user.id,
    fullName: req.body.fullName,
    college: req.body.college || 'Atharva University, Mumbai',
    degree: req.body.degree,
    academicYear: req.body.academicYear,
    documentName,
    documentPath: req.file ? req.file.filename : null,
  });

  const user = await findUserById(req.user.id);
  res.status(201).json({ success: true, request, user });
});

export const getMyVerification = asyncHandler(async (req, res) => {
  const request = await getVerificationByUserId(req.user.id);
  res.json({ success: true, request });
});

export const getAllVerifications = asyncHandler(async (_req, res) => {
  const requests = await listAllVerifications();
  res.json({ success: true, requests });
});

export const getVerificationDocument = asyncHandler(async (req, res) => {
  const record = await getVerificationById(req.params.id, true);
  if (!record || !record.documentPath) {
    throw new AppError('Verification document not found.', 404);
  }

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const filePath = path.resolve(
    __dirname,
    '../private_uploads/verifications',
    path.basename(record.documentPath)
  );
  if (!fs.existsSync(filePath)) {
    throw new AppError('Verification document file missing on server.', 404);
  }

  res.sendFile(filePath);
});

export const approveVerification = asyncHandler(async (req, res) => {
  const request = await reviewVerificationRequest(req.params.id, {
    status: 'approved',
    adminNote: req.body?.adminNote,
  });
  res.json({ success: true, request });
});

export const rejectVerification = asyncHandler(async (req, res) => {
  const request = await reviewVerificationRequest(req.params.id, {
    status: 'rejected',
    adminNote: req.body?.adminNote,
  });
  res.json({ success: true, request });
});
