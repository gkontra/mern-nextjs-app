'use server';

import { toSlug, validateCategory } from '@mearn/shared/category';
import { redirect } from 'next/navigation';
import { requireTrainer } from '@/lib/auth/dal';
import { createCategory, updateCategory } from '@/lib/data/categories';
import { isConnectionError, isDuplicateKeyError } from '@/lib/db/connect';
import { isObjectIdString, readString } from '@/lib/forms/formData';

export type CategoryValues = {
  name: string;
  slug: string;
  description: string;
  moduleId: string;
};

export type CategoryErrors = Partial<Record<keyof CategoryValues, string>>;

export type CategoryFormState = {
  values: CategoryValues;
  errors: CategoryErrors;
  message?: string;
};

const DB_UNREACHABLE = 'Die Datenbank ist nicht erreichbar. Läuft MongoDB?';
const CATEGORY_NOT_FOUND = 'Diese Kategorie gibt es nicht mehr. Öffne sie noch einmal aus der Liste.';

const DUPLICATE_ERRORS: CategoryErrors = {
  name: 'Diesen Namen gibt es schon.',
  slug: 'Diesen Slug gibt es schon.',
};

export const saveCategory = async (_prevState: CategoryFormState, formData: FormData): Promise<CategoryFormState> => {
  await requireTrainer();

  const isEdit = formData.has('categoryId');
  const categoryId = readString(formData, 'categoryId');
  const values: CategoryValues = {
    name: readString(formData, 'name').trim(),
    slug: isEdit ? '' : readString(formData, 'slug').trim(),
    description: readString(formData, 'description').trim(),
    moduleId: readString(formData, 'moduleId'),
  };

  if (isEdit && !isObjectIdString(categoryId)) {
    return { values, errors: {}, message: CATEGORY_NOT_FOUND };
  }

  const slug = values.slug || toSlug(values.name);
  const moduleId = values.moduleId === '' ? null : Number(values.moduleId);
  const errors: CategoryErrors = validateCategory({
    name: values.name,
    slug: isEdit ? undefined : slug,
    description: values.description,
    moduleId,
  });
  if (Object.keys(errors).length > 0) {
    return { values, errors };
  }

  const changes = { name: values.name, description: values.description, moduleId };
  let savedId: string | null;
  try {
    savedId = isEdit ? await updateCategory(categoryId, changes) : await createCategory({ ...changes, slug });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      const field = 'slug' in error.keyPattern ? 'slug' : 'name';
      return { values, errors: { [field]: DUPLICATE_ERRORS[field] } };
    }
    if (isConnectionError(error)) {
      return { values, errors: {}, message: DB_UNREACHABLE };
    }
    throw error;
  }

  if (!savedId) {
    return { values, errors: {}, message: CATEGORY_NOT_FOUND };
  }

  redirect(`/categories?saved=${savedId}`);
};
