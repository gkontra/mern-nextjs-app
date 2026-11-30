import { ANSWER_MAX_LENGTH, QUESTION_MAX_LENGTH, QUESTION_STATUS } from './limits.js';
import { QUESTION_MESSAGES } from './messages.js';
import { hasValidAnswers } from './validators.js';

export const answerFields = () => ({
  text: { type: String, required: true, maxlength: ANSWER_MAX_LENGTH.text },
  isCorrect: { type: Boolean, required: true },
  explanation: { type: String, default: '', maxlength: ANSWER_MAX_LENGTH.explanation },
});

export const questionFields = () => ({
  text: { type: String, required: true, maxlength: QUESTION_MAX_LENGTH.text },
  code: { type: String, default: '', maxlength: QUESTION_MAX_LENGTH.code },
  answers: {
    type: [answerFields()],
    validate: { validator: hasValidAnswers, message: QUESTION_MESSAGES.answers() },
  },
  successMessage: { type: String, default: '', maxlength: QUESTION_MAX_LENGTH.successMessage },
  errorMessage: { type: String, default: '', maxlength: QUESTION_MAX_LENGTH.errorMessage },
  note: { type: String, default: '', maxlength: QUESTION_MAX_LENGTH.note },
  status: { type: String, enum: QUESTION_STATUS, default: 'draft' },
  seedKey: { type: String, unique: true, sparse: true, trim: true },
});
