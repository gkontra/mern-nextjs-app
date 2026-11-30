import { type RefObject, useEffect, useRef } from 'react';

type FormFeedback = {
  message?: string;
};

export const useFocusOnError = (formRef: RefObject<HTMLFormElement | null>, state: FormFeedback) => {
  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.message) {
      alertRef.current?.focus();
      return;
    }
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [formRef, state]);

  return alertRef;
};
