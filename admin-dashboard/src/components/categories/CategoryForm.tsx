'use client';

import Link from 'next/link';
import { useActionState, useRef } from 'react';
import FormAlert from '@/components/forms/FormAlert';
import SelectField from '@/components/forms/SelectField';
import TextField from '@/components/forms/TextField';
import { useFocusOnError } from '@/components/forms/useFocusOnError';
import { saveCategory, type CategoryFormState } from '@/lib/actions/categories';
import type { CategoryFormData } from '@/lib/data/categories';
import type { ModuleOption } from '@/lib/data/modules';

type CategoryFormProps = {
  category?: CategoryFormData;
  moduleOptions: ModuleOption[];
};

const initialState = (category?: CategoryFormData): CategoryFormState => ({
  values: {
    name: category?.name ?? '',
    slug: '',
    description: category?.description ?? '',
    moduleId: category?.moduleId == null ? '' : String(category.moduleId),
  },
  errors: {},
});

export default function CategoryForm({ category, moduleOptions }: CategoryFormProps) {
  const [state, formAction, pending] = useActionState(saveCategory, initialState(category));
  const formRef = useRef<HTMLFormElement>(null);
  const alertRef = useFocusOnError(formRef, state);
  const { values, errors, message } = state;

  return (
    <form ref={formRef} action={formAction} noValidate className="card">
      <div className="card-body">
        <p className="text-secondary">Felder mit * sind Pflichtfelder.</p>
        {message && <FormAlert ref={alertRef} message={message} />}
        {category && <input type="hidden" name="categoryId" value={category.id} />}
        <TextField id="category-name" name="name" label="Name" required defaultValue={values.name} error={errors.name} />
        {category ? (
          <div className="mb-3">
            <p className="form-label mb-1">Slug</p>
            <p className="mb-1">
              <code>{category.slug}</code>
            </p>
            <p className="form-hint">Der Slug ist nach dem Anlegen fest.</p>
          </div>
        ) : (
          <TextField
            id="category-slug"
            name="slug"
            label="Slug"
            defaultValue={values.slug}
            error={errors.slug}
            hint="Leer lassen: wird aus dem Namen erzeugt."
          />
        )}
        <TextField
          id="category-description"
          name="description"
          label="Beschreibung"
          rows={3}
          defaultValue={values.description}
          error={errors.description}
        />
        <SelectField
          key={values.moduleId}
          id="category-module"
          name="moduleId"
          label="Modul"
          options={[{ value: '', label: 'kein Modul' }, ...moduleOptions]}
          defaultValue={values.moduleId}
          error={errors.moduleId}
        />
      </div>
      <div className="card-footer">
        <div className="btn-list">
          <button type="submit" className="btn btn-primary">
            {pending ? 'Wird gespeichert …' : 'Speichern'}
          </button>
          <Link href="/categories" className="btn">
            Abbrechen
          </Link>
        </div>
      </div>
    </form>
  );
}
