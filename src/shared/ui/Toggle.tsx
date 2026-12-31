import type { InputHTMLAttributes, ReactNode, Ref } from 'react';

interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role'> {
  ref?: Ref<HTMLInputElement>;
  label: ReactNode;
}

/** On/off switch, adapted from the react-component library. */
export function Toggle({ label, ...props }: ToggleProps) {
  return (
    <label className="relative inline-flex cursor-pointer items-center gap-3 text-sm font-semibold text-stone-ink has-disabled:cursor-not-allowed has-disabled:opacity-50">
      <input type="checkbox" role="switch" className="peer sr-only" {...props} />
      <span
        aria-hidden="true"
        className="relative h-6 w-11 shrink-0 rounded-full bg-pine-300 transition-colors duration-200 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:duration-200 peer-checked:bg-moss-700 peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-500"
      />
      <span>{label}</span>
    </label>
  );
}
