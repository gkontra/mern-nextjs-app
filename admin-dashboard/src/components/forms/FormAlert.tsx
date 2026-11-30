import type { Ref } from 'react';

type FormAlertProps = {
  ref?: Ref<HTMLDivElement>;
  message: string;
};

export default function FormAlert({ ref, message }: FormAlertProps) {
  return (
    <div ref={ref} className="alert alert-danger" role="alert" tabIndex={-1}>
      {message}
    </div>
  );
}
