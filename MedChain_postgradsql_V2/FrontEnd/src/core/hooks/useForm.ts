import { useCallback, useState } from 'react';

/** Form state helper: values, setter per field, reset. */
export function useForm<T extends { [K in keyof T]: string }>(initial: T) {
  const [values, setValues] = useState<T>(initial);

  const setField = useCallback(
    <K extends keyof T>(key: K) =>
      (event: { target: { value: string } }) =>
        setValues((prev) => ({ ...prev, [key]: event.target.value })),
    [],
  );

  const reset = useCallback(() => setValues(initial), [initial]);

  return { values, setValues, setField, reset };
}
