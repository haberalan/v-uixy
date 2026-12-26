import { shallowRef, type ComponentPublicInstance, type ShallowRef } from "vue";

export type MtTriggerRef = (
  target: Element | ComponentPublicInstance | null,
) => void;

export interface UseTriggerElementReturn {
  element: ShallowRef<HTMLElement | undefined>;
  setElement: MtTriggerRef;
}

export function useTriggerElement(): UseTriggerElementReturn {
  const element = shallowRef<HTMLElement>();

  const setElement: MtTriggerRef = (target) => {
    const el = target instanceof Element ? target : target?.$el;

    element.value = el instanceof HTMLElement ? el : undefined;
  };

  return { element, setElement };
}
