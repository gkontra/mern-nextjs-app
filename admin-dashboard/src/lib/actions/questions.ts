'use server';

import { withoutEmpty } from '@mearn/shared/lib';
import { QUESTION_MESSAGES, QUESTION_STATUS, findRemovedTags, validateQuestion } from '@mearn/shared/question';
import { refresh } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireTrainer } from '@/lib/auth/dal';
import { sanitizeHtml } from '@/lib/content/sanitizeHtml';
import { createQuestion, updateQuestion, updateQuestionStatus, type SaveQuestionResult } from '@/lib/data/questions';
import { isConnectionError } from '@/lib/db/connect';
import { isObjectIdString, readString } from '@/lib/forms/formData';
import { readQuestionForm, type QuestionValues } from '@/lib/forms/questionForm';

export type AnswerErrors = {
  text?: string;
  explanation?: string;
};

export type QuestionErrors = Partial<Record<keyof QuestionValues, string>> & {
  answerErrors?: AnswerErrors[];
};

export type QuestionFormState = {
  values: QuestionValues;
  errors: QuestionErrors;
  message?: string;
};

const INVALID_STATUS_CHANGE = 'Ungültiger Statuswechsel.';
const DB_UNREACHABLE = 'Die Datenbank ist nicht erreichbar. Läuft MongoDB?';
const FORM_INCOMPLETE = 'Das Formular ist unvollständig. Bitte lade die Seite neu.';
const QUESTION_NOT_FOUND = 'Diese Frage gibt es nicht mehr. Öffne sie noch einmal aus der Liste.';
const CATEGORY_REQUIRED = 'Bitte wähle eine Kategorie.';
const CATEGORY_MISSING = 'Diese Kategorie gibt es nicht mehr. Bitte wähle eine andere.';

const SAVE_MESSAGES: Record<Exclude<SaveQuestionResult['status'], 'saved' | 'category-missing'>, string> = {
  'not-found': QUESTION_NOT_FOUND,
  'foreign-answer': 'Mindestens eine Antwort gehört nicht zu dieser Frage. Bitte lade die Seite neu.',
  locked:
    'Diese Frage kommt inzwischen in Testdurchläufen vor. Antworten lassen sich nur noch im Text ändern. Bitte lade die Seite neu.',
};

const tagError = (html: string): string | null => {
  const removedTags = findRemovedTags(html);
  return removedTags.length > 0 ? QUESTION_MESSAGES.tagsNotAllowed(removedTags) : null;
};

const toStoredQuestion = (values: QuestionValues): QuestionValues => ({
  ...values,
  text: sanitizeHtml(values.text),
  note: sanitizeHtml(values.note),
  answers: values.answers.map((answer) => ({ ...answer, text: sanitizeHtml(answer.text) })),
});

const checkQuestion = (values: QuestionValues, stored: QuestionValues): QuestionErrors => {
  const { answerErrors = [], ...fieldErrors }: QuestionErrors = validateQuestion(stored);
  const rowErrors: AnswerErrors[] = values.answers.map((answer, index) => ({
    ...answerErrors[index],
    ...withoutEmpty({ text: tagError(answer.text) }),
  }));

  return {
    ...fieldErrors,
    ...withoutEmpty({
      categoryId: isObjectIdString(values.categoryId) ? null : CATEGORY_REQUIRED,
      text: tagError(values.text),
      note: tagError(values.note),
    }),
    ...(rowErrors.some((errors) => Object.keys(errors).length > 0) ? { answerErrors: rowErrors } : {}),
  };
};

export const setQuestionStatus = async (formData: FormData): Promise<void> => {
  await requireTrainer();

  const questionId = formData.get('questionId');
  const status = formData.get('status');

  const validId = typeof questionId === 'string' && isObjectIdString(questionId);
  if (!validId || typeof status !== 'string' || !QUESTION_STATUS.includes(status)) {
    throw new Error(INVALID_STATUS_CHANGE);
  }

  await updateQuestionStatus(questionId, status);
  refresh();
};

export const saveQuestion = async (prevState: QuestionFormState, formData: FormData): Promise<QuestionFormState> => {
  await requireTrainer();

  const isEdit = formData.has('questionId');
  const questionId = readString(formData, 'questionId');
  const values = readQuestionForm(formData);
  if (!values) {
    return { values: prevState.values, errors: {}, message: FORM_INCOMPLETE };
  }
  if (isEdit && !isObjectIdString(questionId)) {
    return { values, errors: {}, message: QUESTION_NOT_FOUND };
  }

  const stored = toStoredQuestion(values);
  const errors = checkQuestion(values, stored);
  if (Object.keys(errors).length > 0) {
    return { values, errors };
  }

  let result: SaveQuestionResult;
  try {
    result = isEdit ? await updateQuestion(questionId, stored) : await createQuestion(stored);
  } catch (error) {
    if (isConnectionError(error)) {
      return { values, errors: {}, message: DB_UNREACHABLE };
    }
    throw error;
  }

  if (result.status === 'category-missing') {
    return { values, errors: { categoryId: CATEGORY_MISSING } };
  }
  if (result.status !== 'saved') {
    return { values, errors: {}, message: SAVE_MESSAGES[result.status] };
  }

  redirect(`/questions?category=${stored.categoryId}&saved=${result.id}`);
};
