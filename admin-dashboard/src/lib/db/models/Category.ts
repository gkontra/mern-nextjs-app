import 'server-only';
import { categoryFields } from '@mearn/shared/category';
import { Schema, model, models, type InferSchemaType } from 'mongoose';

const categorySchema = new Schema(categoryFields(), { timestamps: true });

export type CategoryDoc = InferSchemaType<typeof categorySchema>;

const createCategoryModel = () => model('Category', categorySchema);

export const Category =
  (models.Category as ReturnType<typeof createCategoryModel> | undefined) ?? createCategoryModel();
