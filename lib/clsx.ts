/** Tiny classNames helper — joins truthy string args with a space. */
export function clsx(
  ...args: Array<string | false | null | undefined>
): string {
  return args.filter(Boolean).join(" ");
}
