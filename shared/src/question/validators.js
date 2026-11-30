import { withoutEmpty } from '../lib/index.js';
import { ALLOWED_TAGS, ANSWER_COUNT, ANSWER_MAX_LENGTH, QUESTION_MAX_LENGTH, QUESTION_STATUS } from './limits.js';
import { QUESTION_MESSAGES } from './messages.js';

export const hasValidAnswers = (answers) =>
  answers.length >= ANSWER_COUNT.min &&
  answers.length <= ANSWER_COUNT.max &&
  answers.some((answer) => answer.isCorrect);

export const findRemovedTags = (html = '') => {
  const tags = [...html.matchAll(/<([a-z][a-z0-9]*)\b/gi)].map(([, tag]) => tag.toLowerCase());

  return [...new Set(tags)].filter((tag) => !ALLOWED_TAGS.includes(tag));
};

const lengthError = (value, max, message) => (value.length > max ? message(max) : null);

const requiredText = (value, max, requiredMessage, lengthMessage) =>
  value.trim() === '' ? requiredMessage : lengthError(value, max, lengthMessage);

const validateAnswer = ({ text, explanation }) =>
  withoutEmpty({
    text: requiredText(text, ANSWER_MAX_LENGTH.text, QUESTION_MESSAGES.answerTextRequired, QUESTION_MESSAGES.answerTextLength),
    explanation: lengthError(explanation, ANSWER_MAX_LENGTH.explanation, QUESTION_MESSAGES.explanationLength),
  });

export const validateQuestion = ({ text, code, answers, successMessage, errorMessage, note, status }) => {
  const answerErrors = answers.map(validateAnswer);
  const errors = withoutEmpty({
    text: requiredText(text, QUESTION_MAX_LENGTH.text, QUESTION_MESSAGES.textRequired, QUESTION_MESSAGES.textLength),
    code: lengthError(code, QUESTION_MAX_LENGTH.code, QUESTION_MESSAGES.codeLength),
    answers: hasValidAnswers(answers) ? null : QUESTION_MESSAGES.answers(),
    successMessage: lengthError(successMessage, QUESTION_MAX_LENGTH.successMessage, QUESTION_MESSAGES.successMessageLength),
    errorMessage: lengthError(errorMessage, QUESTION_MAX_LENGTH.errorMessage, QUESTION_MESSAGES.errorMessageLength),
    note: lengthError(note, QUESTION_MAX_LENGTH.note, QUESTION_MESSAGES.noteLength),
    status: QUESTION_STATUS.includes(status) ? null : QUESTION_MESSAGES.status,
  });

  return answerErrors.some((rowErrors) => Object.keys(rowErrors).length > 0) ? { ...errors, answerErrors } : errors;
};
