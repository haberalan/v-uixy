import { onScopeDispose, toValue, type MaybeRefOrGetter, type Ref } from "vue";

export interface UseDelayedOpenOptions {
  open: Ref<boolean | undefined>;
  openDelay: MaybeRefOrGetter<number>;
  closeDelay: MaybeRefOrGetter<number>;
}

export interface UseDelayedOpenReturn {
  show: () => void;
  hide: () => void;
  scheduleShow: (delay?: number) => void;
  scheduleHide: () => void;
  cancel: () => void;
}

export function useDelayedOpen(
  options: UseDelayedOpenOptions,
): UseDelayedOpenReturn {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const cancel = () => {
    clearTimeout(timer);
    timer = undefined;
  };

  const show = () => {
    cancel();
    options.open.value = true;
  };

  const hide = () => {
    cancel();
    options.open.value = false;
  };

  const schedule = (action: () => void, delay: number) => {
    cancel();

    if (delay <= 0) {
      action();
      return;
    }

    timer = setTimeout(action, delay);
  };

  const scheduleShow = (delay = toValue(options.openDelay)) =>
    schedule(show, delay);

  const scheduleHide = () => schedule(hide, toValue(options.closeDelay));

  onScopeDispose(cancel);

  return { show, hide, scheduleShow, scheduleHide, cancel };
}
