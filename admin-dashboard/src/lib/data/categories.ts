import 'server-only';
import { byModuleThenName } from '@mearn/shared/category';
import type { Types } from 'mongoose';
import { requireTrainer } from '@/lib/auth/dal';
import { connectDb, isConnectionError } from '@/lib/db/connect';
import { isObjectIdString } from '@/lib/forms/formData';
import { Category } from '@/lib/db/models/Category';
import { Module } from '@/lib/db/models/Module';
import { Question } from '@/lib/db/models/Question';

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  moduleId: number | null;
  moduleTitle: string | null;
  published: number;
  draft: number;
};

export type CategoryOverviewResult = { status: 'ok'; categories: CategoryRow[] } | { status: 'unreachable' };

export type CategoryFormData = {
  id: string;
  name: string;
  slug: string;
  description: string;
  moduleId: number | null;
};

export type CategoryResult =
  | { status: 'ok'; category: CategoryFormData }
  | { status: 'not-found' }
  | { status: 'unreachable' };

export type CategoryInput = {
  name: string;
  slug: string;
  description: string;
  moduleId: number | null;
};

export type CategoryChanges = Omit<CategoryInput, 'slug'>;

type StatusCount = {
  _id: { categoryId: Types.ObjectId; status: string };
  count: number;
};

const countKey = (categoryId: string, status: string): string => `${categoryId}:${status}`;

export const getCategoryOverview = async (): Promise<CategoryOverviewResult> => {
  try {
    await requireTrainer();
    await connectDb();
    const [categories, modules, counts] = await Promise.all([
      Category.find().select('name slug moduleId').lean(),
      Module.find().select('-_id moduleId title').lean(),
      Question.aggregate<StatusCount>([
        { $group: { _id: { categoryId: '$categoryId', status: '$status' }, count: { $sum: 1 } } },
      ]),
    ]);

    const titleByModuleId = new Map(modules.map(({ moduleId, title }) => [moduleId, title]));
    const countByKey = new Map(
      counts.map(({ _id, count }) => [countKey(String(_id.categoryId), _id.status), count]),
    );

    const rows = categories
      .map((category) => {
        const id = String(category._id);
        const moduleId = category.moduleId ?? null;
        return {
          id,
          name: category.name,
          slug: category.slug,
          moduleId,
          moduleTitle: moduleId === null ? null : (titleByModuleId.get(moduleId) ?? null),
          published: countByKey.get(countKey(id, 'published')) ?? 0,
          draft: countByKey.get(countKey(id, 'draft')) ?? 0,
        };
      })
      .sort(byModuleThenName);

    return { status: 'ok', categories: rows };
  } catch (error) {
    if (isConnectionError(error)) {
      return { status: 'unreachable' };
    }
    throw error;
  }
};

export const getCategory = async (categoryId: string): Promise<CategoryResult> => {
  try {
    await requireTrainer();
    if (!isObjectIdString(categoryId)) {
      return { status: 'not-found' };
    }
    await connectDb();
    const category = await Category.findById(categoryId).select('name slug description moduleId').lean();
    if (!category) {
      return { status: 'not-found' };
    }

    return {
      status: 'ok',
      category: {
        id: String(category._id),
        name: category.name,
        slug: category.slug,
        description: category.description ?? '',
        moduleId: category.moduleId ?? null,
      },
    };
  } catch (error) {
    if (isConnectionError(error)) {
      return { status: 'unreachable' };
    }
    throw error;
  }
};

export const createCategory = async (input: CategoryInput): Promise<string> => {
  await requireTrainer();
  await connectDb();

  const category = await Category.create(input);
  return String(category._id);
};

export const updateCategory = async (categoryId: string, changes: CategoryChanges): Promise<string | null> => {
  await requireTrainer();
  await connectDb();

  const category = await Category.findById(categoryId);
  if (!category) {
    return null;
  }

  category.set(changes);
  await category.save();
  return String(category._id);
};

export const getSavedCategoryName = async (categoryId: string): Promise<string | null> => {
  try {
    await requireTrainer();
    if (!isObjectIdString(categoryId)) {
      return null;
    }
    await connectDb();
    const category = await Category.findById(categoryId).select('name').lean();
    return category?.name ?? null;
  } catch (error) {
    if (isConnectionError(error)) {
      return null;
    }
    throw error;
  }
};
