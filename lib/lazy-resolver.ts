import type { FieldValues, Resolver } from "react-hook-form";

/** Form validation that is downloaded when it is first needed (on the first check or submit). */
export function lazyResolver<T extends FieldValues>(load: () => Promise<Resolver<T>>): Resolver<T> {
  let ready: Promise<Resolver<T>> | undefined;
  return async (values, context, options) => {
    ready ??= load().catch((e) => {
      ready = undefined; // offline for a moment: try again next time
      throw e;
    });
    return (await ready)(values, context, options);
  };
}
