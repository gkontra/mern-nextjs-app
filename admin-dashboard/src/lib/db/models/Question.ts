import 'server-only';
import { questionFields } from '@mearn/shared/question';
import { Schema, model, models, type InferSchemaType } from 'mongoose';

const questionSchema = new Schema(
  {
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    ...questionFields(),
  },
  { timestamps: true },
);

export type QuestionDoc = InferSchemaType<typeof questionSchema>;

const createQuestionModel = () => model('Question', questionSchema);

export const Question =
  (models.Question as ReturnType<typeof createQuestionModel> | undefined) ?? createQuestionModel();
