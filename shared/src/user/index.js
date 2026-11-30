import { NAME_LENGTH } from '../auth/index.js';

export const ROLES = ['participant', 'trainer'];

export const ROLE_LABELS = {
  participant: 'Teilnehmer:in',
  trainer: 'Trainer:in',
};

export const userFields = () => ({
  name: { type: String, required: true, trim: true, minlength: NAME_LENGTH.min, maxlength: NAME_LENGTH.max },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ROLES, default: 'participant' },
});
