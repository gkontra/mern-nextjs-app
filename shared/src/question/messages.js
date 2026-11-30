import { formatList } from '../lib/index.js';
import { ALLOWED_TAGS, ANSWER_COUNT, ANSWER_MAX_LENGTH, QUESTION_MAX_LENGTH } from './limits.js';

export const QUESTION_STATUS_LABELS = {
  draft: 'Entwurf',
  published: 'Veröffentlicht',
};

const formatTags = (tags) => formatList(tags.map((tag) => `<${tag}>`), 'und');

export const QUESTION_MESSAGES = {
  answers: ({ min, max } = ANSWER_COUNT) =>
    `Eine Frage braucht ${min} bis ${max} Antworten, mindestens eine davon richtig.`,
  textRequired: 'Bitte gib einen Fragetext ein.',
  textLength: (max = QUESTION_MAX_LENGTH.text) => `Der Fragetext darf höchstens ${max} Zeichen lang sein.`,
  codeLength: (max = QUESTION_MAX_LENGTH.code) => `Der Code darf höchstens ${max} Zeichen lang sein.`,
  answerTextRequired: 'Bitte gib einen Antworttext ein.',
  answerTextLength: (max = ANSWER_MAX_LENGTH.text) => `Der Antworttext darf höchstens ${max} Zeichen lang sein.`,
  explanationLength: (max = ANSWER_MAX_LENGTH.explanation) =>
    `Die Erklärung darf höchstens ${max} Zeichen lang sein.`,
  successMessageLength: (max = QUESTION_MAX_LENGTH.successMessage) =>
    `Die Erfolgsmeldung darf höchstens ${max} Zeichen lang sein.`,
  errorMessageLength: (max = QUESTION_MAX_LENGTH.errorMessage) =>
    `Die Fehlermeldung darf höchstens ${max} Zeichen lang sein.`,
  noteLength: (max = QUESTION_MAX_LENGTH.note) => `Der Hinweis darf höchstens ${max} Zeichen lang sein.`,
  status: `Wähle ${formatList(
    Object.values(QUESTION_STATUS_LABELS).map((label) => `„${label}“`),
    'oder',
  )}.`,
  allowedTags: (tags = ALLOWED_TAGS) => `Erlaubt sind ${formatTags(tags)}.`,
  tagsNotAllowed: (removedTags, tags = ALLOWED_TAGS) =>
    `Nicht erlaubt: ${formatTags(removedTags)}. Erlaubt sind ${formatTags(tags)}.`,
};
