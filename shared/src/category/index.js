import { withoutEmpty } from '../lib/index.js';
import { MODULE_ID, MODULE_MESSAGES } from '../module/index.js';

export const CATEGORY_MAX_LENGTH = { name: 60, slug: 40, description: 300 };
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const categoryFields = () => ({
  name: { type: String, required: true, unique: true, trim: true, maxlength: CATEGORY_MAX_LENGTH.name },
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    maxlength: CATEGORY_MAX_LENGTH.slug,
    match: SLUG_PATTERN,
  },
  description: { type: String, default: '', trim: true, maxlength: CATEGORY_MAX_LENGTH.description },
  moduleId: {
    type: Number,
    default: null,
    min: MODULE_ID.min,
    max: MODULE_ID.max,
    validate: {
      validator: (value) => value === null || Number.isInteger(value),
      message: MODULE_MESSAGES.moduleIdInteger,
    },
  },
});

export const byModuleThenName = (a, b) =>
  (a.moduleId ?? Infinity) - (b.moduleId ?? Infinity) || a.name.localeCompare(b.name, 'de');

export const CATEGORY_MESSAGES = {
  nameRequired: 'Bitte gib einen Namen ein.',
  nameLength: (max = CATEGORY_MAX_LENGTH.name) => `Der Name darf höchstens ${max} Zeichen lang sein.`,
  slugRequired: 'Aus diesem Namen lässt sich kein Slug erzeugen. Bitte gib einen Slug ein.',
  slugLength: (max = CATEGORY_MAX_LENGTH.slug) => `Der Slug darf höchstens ${max} Zeichen lang sein.`,
  slugPattern: 'Der Slug darf nur Kleinbuchstaben, Ziffern und einzelne Bindestriche enthalten, z. B. react-hooks.',
  descriptionLength: (max = CATEGORY_MAX_LENGTH.description) =>
    `Die Beschreibung darf höchstens ${max} Zeichen lang sein.`,
  moduleId: ({ min, max } = MODULE_ID) => `Wähle ein Modul von ${min} bis ${max} oder „kein Modul“.`,
};

const validateName = (name) => {
  if (name === '') {
    return CATEGORY_MESSAGES.nameRequired;
  }
  return name.length > CATEGORY_MAX_LENGTH.name ? CATEGORY_MESSAGES.nameLength() : null;
};

const validateSlug = (slug) => {
  if (slug === '') {
    return CATEGORY_MESSAGES.slugRequired;
  }
  if (slug.length > CATEGORY_MAX_LENGTH.slug) {
    return CATEGORY_MESSAGES.slugLength();
  }
  return SLUG_PATTERN.test(slug) ? null : CATEGORY_MESSAGES.slugPattern;
};

const validateModuleId = (moduleId) =>
  moduleId === null || (Number.isInteger(moduleId) && moduleId >= MODULE_ID.min && moduleId <= MODULE_ID.max)
    ? null
    : CATEGORY_MESSAGES.moduleId();

export const validateCategory = ({ name, slug, description, moduleId }) => {
  const trimmedName = name.trim();
  const trimmedSlug = slug?.trim();
  const checkSlug = trimmedSlug !== undefined && (trimmedName !== '' || trimmedSlug !== '');

  return withoutEmpty({
    name: validateName(trimmedName),
    slug: checkSlug ? validateSlug(trimmedSlug) : null,
    description:
      description.trim().length > CATEGORY_MAX_LENGTH.description ? CATEGORY_MESSAGES.descriptionLength() : null,
    moduleId: validateModuleId(moduleId),
  });
};

const UMLAUTS = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };

export const toSlug = (text, maxLength = CATEGORY_MAX_LENGTH.slug) =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[äöüß]/g, (char) => UMLAUTS[char])
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maxLength)
    .replace(/-$/, '');
