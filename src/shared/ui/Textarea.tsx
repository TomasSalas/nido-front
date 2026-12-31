import type { Ref, TextareaHTMLAttributes } from 'react';
import { cn } from '../utils/cn';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  ref?: Ref<HTMLTextAreaElement>;
}

/** Textarea that grows with its content, adapted from the react-component library. */
export function Textarea({ className, rows = 2, ...props }: TextareaProps) {
  return (
    <textarea rows={rows} className={cn('nido-input field-sizing-content max-h-48', className)} {...props} />
  );
}
