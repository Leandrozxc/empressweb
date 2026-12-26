/** Minimal class-name concatenation utility (no external dependency needed). */
export function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(' ');
}
