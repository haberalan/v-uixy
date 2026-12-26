import {
  computed,
  ref,
  toValue,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
} from "vue";
import type { MtFieldStatus } from "~/types/field";

export type MtValidationRule = (value: string) => true | string;

export type UseValidationProps = {
  validation: MaybeRefOrGetter<MtValidationRule[]>;
  base?: MaybeRefOrGetter<string | undefined>;
};

export interface UseInputValidationResetOptions {
  keepTouched?: boolean;
}

export interface MtValidatedControl<
  T extends HTMLElement = HTMLInputElement,
> {
  focus: () => void;
  el?: T | null;
}

export interface MtInputValidationBindings<
  T extends HTMLElement = HTMLInputElement,
> {
  ref: Ref<MtValidatedControl<T> | null>;
  modelValue: string;
  "onUpdate:modelValue": (value: string | number | null | undefined) => void;
  status: MtFieldStatus;
  errorText: string | undefined;
  onBlur: () => void;
}

export function useInputValidation<T extends HTMLElement = HTMLInputElement>({
  validation,
  base,
}: UseValidationProps) {
  const value = ref(toValue(base) ?? "");
  const touched = ref(false);
  const error = ref<string | undefined>(undefined);
  const controlRef: Ref<MtValidatedControl<T> | null> = ref(null);

  const setValue = (next: string | number | null | undefined) => {
    if (error.value) error.value = undefined;
    value.value = next === null || next === undefined ? "" : String(next);
  };

  const onInput = (event: Event) => {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;

    setValue(target.value);
  };

  const onBlur = () => {
    touched.value = true;
  };

  const ruleMessage = computed(() => {
    for (const rule of toValue(validation)) {
      const result = rule(value.value);

      if (result !== true) return result;
    }

    return undefined;
  });

  const valid = computed(() => !error.value && ruleMessage.value === undefined);

  const status = computed<MtFieldStatus>(() => {
    if (!touched.value) return "default";

    return valid.value ? "valid" : "error";
  });

  const errorText = computed(() =>
    touched.value ? (error.value ?? ruleMessage.value) : undefined,
  );

  const reset = ({
    keepTouched = false,
  }: UseInputValidationResetOptions = {}) => {
    touched.value = keepTouched;
    error.value = undefined;
    value.value = toValue(base) ?? "";
  };

  const setError = (message: string) => {
    error.value = message;
    touched.value = true;
  };

  const focus = () => controlRef.value?.focus();

  const bindings: ComputedRef<MtInputValidationBindings<T>> = computed(
    () => ({
      ref: controlRef,
      modelValue: value.value,
      "onUpdate:modelValue": setValue,
      status: status.value,
      errorText: errorText.value,
      onBlur,
    }),
  );

  return {
    ref: controlRef,
    value,
    touched,
    errorText,
    status,
    valid,
    error,
    reset,
    setError,
    focus,
    onInput,
    onBlur,
    bindings,
  };
}

export default useInputValidation;
