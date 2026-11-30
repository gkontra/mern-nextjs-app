import 'server-only';
import { byModuleThenName } from '@mearn/shared/category';
import { QUESTION_MESSAGES, QUESTION_STATUS, hasValidAnswers } from '@mearn/shared/question';
import type { Types } from 'mongoose';
import { requireTrainer } from '@/lib/auth/dal';
import { toExcerpt } from '@/lib/content/excerpt';
import { connectDb, isConnectionError } from '@/lib/db/connect';
import { Attempt } from '@/lib/db/models/Attempt';
import { Category } from '@/lib/db/models/Category';
import { Question } from '@/lib/db/models/Question';
import { isObjectIdString } from '@/lib/forms/formData';
import type { AnswerValues, QuestionValues } from '@/lib/forms/questionForm';

export type QuestionQuery = Record<string, string | string[] | undefined>;

export type QuestionFilters = {
  category: string | null;
  status: string | null;
  ignored: boolean;
};

export type CategoryOption = {
  id: string;
  name: string;
};

export type AnswerPreview = {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation: string;
};

export type QuestionPreviewData = {
  text: string;
  code: string;
  answers: AnswerPreview[];
  successMessage: string;
  errorMessage: string;
  note: string;
};

export type QuestionRow = {
  id: string;
  categoryId: string;
  categoryName: string;
  excerpt: string;
  label: string;
  status: string;
  answerCount: number;
  correctCount: number;
  canPublish: boolean;
  seedKey: string | null;
  preview: QuestionPreviewData;
};

export type QuestionListResult =
  | { status: 'ok'; categories: CategoryOption[]; filters: QuestionFilters; questions: QuestionRow[] }
  | { status: 'unreachable' };

export type CategoryOptionsResult = { status: 'ok'; categories: CategoryOption[] } | { status: 'unreachable' };

export type QuestionFormData = {
  id: string;
  seedKey: string | null;
  locked: boolean;
  values: QuestionValues;
};

export type QuestionResult =
  | { status: 'ok'; question: QuestionFormData }
  | { status: 'not-found' }
  | { status: 'unreachable' };

export type SaveQuestionResult =
  | { status: 'saved'; id: string }
  | { status: 'category-missing' }
  | { status: 'not-found' }
  | { status: 'foreign-answer' }
  | { status: 'locked' };

type StoredAnswer = {
  _id: Types.ObjectId;
  text: string;
  isCorrect: boolean;
  explanation?: string | null;
};

const LABEL_LENGTH = 60;
const QUESTION_NOT_FOUND = 'Diese Frage gibt es nicht.';

const isSet = (value: string | string[] | undefined): boolean => value !== undefined && value !== '';

const parseQuestionFilters = (query: QuestionQuery, categoryIds: Set<string>): QuestionFilters => {
  const { category, status } = query;
  const validCategory = typeof category === 'string' && categoryIds.has(category) ? category : null;
  const validStatus = typeof status === 'string' && QUESTION_STATUS.includes(status) ? status : null;

  return {
    category: validCategory,
    status: validStatus,
    ignored: (isSet(category) && !validCategory) || (isSet(status) && !validStatus),
  };
};

const loadCategories = async () => {
  const docs = await Category.find().select('name moduleId').lean();

  return docs
    .map(({ _id, name, moduleId }) => ({ id: String(_id), name, moduleId: moduleId ?? null }))
    .sort(byModuleThenName);
};

const toAnswerValues = (answers: StoredAnswer[]): AnswerValues[] =>
  answers.map(({ _id, text, isCorrect, explanation }) => ({
    id: String(_id),
    text,
    isCorrect,
    explanation: explanation ?? '',
  }));

const isQuestionInUse = async (questionId: string): Promise<boolean> =>
  (await Attempt.exists({ 'items.questionId': questionId })) !== null;

export const getQuestionList = async (query: QuestionQuery): Promise<QuestionListResult> => {
  try {
    await requireTrainer();
    await connectDb();
    const categories = await loadCategories();

    const filters = parseQuestionFilters(query, new Set(categories.map(({ id }) => id)));
    const dbFilter: { categoryId?: string; status?: string } = {};
    if (filters.category) {
      dbFilter.categoryId = filters.category;
    }
    if (filters.status) {
      dbFilter.status = filters.status;
    }
    const docs = await Question.find(dbFilter).sort({ createdAt: 1, _id: 1 }).lean();

    const rankById = new Map(categories.map(({ id }, index) => [id, index]));
    const nameById = new Map(categories.map(({ id, name }) => [id, name]));

    const questions = docs
      .map((doc) => {
        const categoryId = String(doc.categoryId);
        const answers = toAnswerValues(doc.answers);
        return {
          id: String(doc._id),
          categoryId,
          categoryName: nameById.get(categoryId) ?? '–',
          excerpt: toExcerpt(doc.text),
          label: toExcerpt(doc.text, LABEL_LENGTH),
          status: doc.status ?? 'draft',
          answerCount: answers.length,
          correctCount: answers.filter(({ isCorrect }) => isCorrect).length,
          canPublish: hasValidAnswers(answers),
          seedKey: doc.seedKey ?? null,
          preview: {
            text: doc.text,
            code: doc.code ?? '',
            answers,
            successMessage: doc.successMessage ?? '',
            errorMessage: doc.errorMessage ?? '',
            note: doc.note ?? '',
          },
        };
      })
      .sort((a, b) => (rankById.get(a.categoryId) ?? Infinity) - (rankById.get(b.categoryId) ?? Infinity));

    return {
      status: 'ok',
      categories: categories.map(({ id, name }) => ({ id, name })),
      filters,
      questions,
    };
  } catch (error) {
    if (isConnectionError(error)) {
      return { status: 'unreachable' };
    }
    throw error;
  }
};

export const updateQuestionStatus = async (questionId: string, status: string): Promise<void> => {
  await requireTrainer();
  await connectDb();

  const question = await Question.findById(questionId).select('answers').lean();
  if (!question) {
    throw new Error(QUESTION_NOT_FOUND);
  }
  if (status === 'published' && !hasValidAnswers(question.answers)) {
    throw new Error(QUESTION_MESSAGES.answers());
  }

  await Question.updateOne({ _id: questionId }, { $set: { status } }, { runValidators: true });
};

export const getCategoryOptions = async (): Promise<CategoryOptionsResult> => {
  try {
    await requireTrainer();
    await connectDb();
    const categories = await loadCategories();

    return { status: 'ok', categories: categories.map(({ id, name }) => ({ id, name })) };
  } catch (error) {
    if (isConnectionError(error)) {
      return { status: 'unreachable' };
    }
    throw error;
  }
};

export const getQuestion = async (questionId: string): Promise<QuestionResult> => {
  try {
    await requireTrainer();
    if (!isObjectIdString(questionId)) {
      return { status: 'not-found' };
    }
    await connectDb();
    const [question, locked] = await Promise.all([
      Question.findById(questionId).lean(),
      isQuestionInUse(questionId),
    ]);
    if (!question) {
      return { status: 'not-found' };
    }

    return {
      status: 'ok',
      question: {
        id: String(question._id),
        seedKey: question.seedKey ?? null,
        locked,
        values: {
          categoryId: String(question.categoryId),
          text: question.text,
          code: question.code ?? '',
          answers: toAnswerValues(question.answers),
          successMessage: question.successMessage ?? '',
          errorMessage: question.errorMessage ?? '',
          note: question.note ?? '',
          status: question.status ?? 'draft',
        },
      },
    };
  } catch (error) {
    if (isConnectionError(error)) {
      return { status: 'unreachable' };
    }
    throw error;
  }
};

export const createQuestion = async (input: QuestionValues): Promise<SaveQuestionResult> => {
  await requireTrainer();
  await connectDb();

  if (!(await Category.exists({ _id: input.categoryId }))) {
    return { status: 'category-missing' };
  }

  const { answers, ...fields } = input;
  const question = await Question.create({
    ...fields,
    answers: answers.map(({ text, isCorrect, explanation }) => ({ text, isCorrect, explanation })),
  });
  return { status: 'saved', id: String(question._id) };
};

export const updateQuestion = async (questionId: string, input: QuestionValues): Promise<SaveQuestionResult> => {
  await requireTrainer();
  await connectDb();

  const [categoryFound, question, locked] = await Promise.all([
    Category.exists({ _id: input.categoryId }),
    Question.findById(questionId),
    isQuestionInUse(questionId),
  ]);
  if (!categoryFound) {
    return { status: 'category-missing' };
  }
  if (!question) {
    return { status: 'not-found' };
  }

  const storedIds = question.answers.map(({ _id }) => String(_id));
  const sentIds = input.answers.map(({ id }) => id);
  const keptIds = sentIds.filter((id) => id !== '');
  if (keptIds.some((id) => !storedIds.includes(id)) || new Set(keptIds).size < keptIds.length) {
    return { status: 'foreign-answer' };
  }
  if (locked && sentIds.join() !== storedIds.join()) {
    return { status: 'locked' };
  }
  if (locked && input.answers.some(({ isCorrect }, index) => isCorrect !== question.answers[index].isCorrect)) {
    return { status: 'locked' };
  }

  const { answers, ...fields } = input;
  question.set({
    ...fields,
    answers: answers.map(({ id, text, isCorrect, explanation }, index) => ({
      ...(id ? { _id: id } : {}),
      text,
      isCorrect: locked ? question.answers[index].isCorrect : isCorrect,
      explanation,
    })),
  });
  await question.save();
  return { status: 'saved', id: String(question._id) };
};

export const questionExists = async (questionId: string): Promise<boolean> => {
  try {
    await requireTrainer();
    if (!isObjectIdString(questionId)) {
      return false;
    }
    await connectDb();
    return (await Question.exists({ _id: questionId })) !== null;
  } catch (error) {
    if (isConnectionError(error)) {
      return false;
    }
    throw error;
  }
};
