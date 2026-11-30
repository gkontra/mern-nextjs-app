const OBJECT_ID_PATTERN = /^[0-9a-f]{24}$/;

export const readString = (formData: FormData, name: string): string => {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
};

export const readStrings = (formData: FormData, name: string): string[] =>
  formData.getAll(name).filter((value): value is string => typeof value === 'string');

export const isObjectIdString = (value: string): boolean => OBJECT_ID_PATTERN.test(value);
