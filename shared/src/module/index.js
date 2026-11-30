export const MODULE_ID = { min: 1, max: 7 };
export const MODULE_STATUS = ['draft', 'published'];

export const MODULE_STATUS_LABELS = {
  draft: 'Entwurf',
  published: 'Veröffentlicht',
};

export const MODULE_MESSAGES = {
  moduleIdInteger: 'moduleId muss eine ganze Zahl sein.',
};

export const moduleFields = () => ({
  moduleId: {
    type: Number,
    required: true,
    unique: true,
    min: MODULE_ID.min,
    max: MODULE_ID.max,
    validate: { validator: Number.isInteger, message: MODULE_MESSAGES.moduleIdInteger },
  },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  status: { type: String, enum: MODULE_STATUS, default: 'draft' },
  imageKey: { type: String, required: true, trim: true },
  tags: { type: [String], default: [] },
});
