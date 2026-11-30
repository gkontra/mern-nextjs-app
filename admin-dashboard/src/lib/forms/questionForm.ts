import { ANSWER_COUNT } from '@mearn/shared/question';
import { readString, readStrings } from '@/lib/forms/formData';

export type AnswerValues = {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation: string;
};

export type QuestionValues = {
  categoryId: string;
  text: string;
  code: string;
  answers: AnswerValues[];
  successMessage: string;
  errorMessage: string;
  note: string;
  status: string;
};

const toUnixLineBreaks = (value: string): string => value.replace(/\r\n?/g, '\n');

const tidy = (value: string): string => toUnixLineBreaks(value).trim();

const readText = (formData: FormData, name: string): string => tidy(readString(formData, name));

export const readQuestionForm = (formData: FormData): QuestionValues | null => {
  const ids = readStrings(formData, 'answerId');
  const texts = readStrings(formData, 'answerText');
  const explanations = readStrings(formData, 'answerExplanation');
  const correctPositions = readStrings(formData, 'answerCorrect');
  const positions = texts.map((_, index) => String(index));

  const complete =
    ids.length === texts.length &&
    explanations.length === texts.length &&
    texts.length <= ANSWER_COUNT.max &&
    correctPositions.every((position) => positions.includes(position));
  if (!complete) {
    return null;
  }

  return {
    categoryId: readString(formData, 'categoryId'),
    text: readText(formData, 'text'),
    code: toUnixLineBreaks(readString(formData, 'code')).trimEnd(),
    answers: texts.map((text, index) => ({
      id: ids[index],
      text: tidy(text),
      isCorrect: correctPositions.includes(positions[index]),
      explanation: tidy(explanations[index]),
    })),
    successMessage: readText(formData, 'successMessage'),
    errorMessage: readText(formData, 'errorMessage'),
    note: readText(formData, 'note'),
    status: readString(formData, 'status'),
  };
};
