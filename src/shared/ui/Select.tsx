import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type Ref } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../utils/cn';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface SelectProps<T extends string> {
  id: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  onBlur?: () => void;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

const GAP = 4;
const TYPEAHEAD_RESET_MS = 600;

/**
 * Select-only combobox, adapted from the react-component library.
 * The list is a manual popover: it renders in the top layer, so a native modal
 * <dialog> neither clips it nor makes it inert (a portal to <body> would be).
 */
export function Select<T extends string>({
  id,
  value,
  options,
  onChange,
  onBlur,
  className,
  ref,
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ text: '', at: 0 });

  const listboxId = `${id}-listbox`;
  const optionId = (index: number) => `${id}-option-${index}`;
  const selectedIndex = options.findIndex((option) => option.value === value);

  useLayoutEffect(() => {
    const list = listRef.current;
    const anchor = wrapperRef.current?.getBoundingClientRect();
    if (!open || !list || !anchor) return;

    list.showPopover();
    list.style.left = `${anchor.left}px`;
    list.style.width = `${anchor.width}px`;
    const below = window.innerHeight - anchor.bottom;
    const opensUp = below < list.offsetHeight + GAP && anchor.top > below;
    list.style.top = opensUp
      ? `${Math.max(GAP, anchor.top - list.offsetHeight - GAP)}px`
      : `${anchor.bottom + GAP}px`;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event.target instanceof Node && listRef.current?.contains(event.target)) return;
      setOpen(false);
    };
    // Safari does not focus a clicked button, so blur alone would leave the list open.
    const closeFromOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && wrapperRef.current?.contains(event.target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', closeFromOutside);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', closeFromOutside);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  function moveTo(index: number) {
    const next = Math.min(options.length - 1, Math.max(0, index));
    setActiveIndex(next);
    listRef.current?.children[next]?.scrollIntoView({ block: 'nearest' });
  }

  function openList() {
    setActiveIndex(Math.max(0, selectedIndex));
    setOpen(true);
  }

  function choose(index: number) {
    const option = options[index];
    if (option) onChange(option.value);
    setOpen(false);
  }

  function handleTypeahead(key: string, timeStamp: number) {
    const previous = timeStamp - typeahead.current.at < TYPEAHEAD_RESET_MS ? typeahead.current.text : '';
    const text = previous + key.toLowerCase();
    typeahead.current = { text, at: timeStamp };
    const match = options.findIndex((option) => option.label.toLowerCase().startsWith(text));
    if (match === -1) return;
    if (open) moveTo(match);
    else choose(match);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Tab') {
      if (open) choose(activeIndex);
      return;
    }
    if (event.key === 'Escape') {
      if (!open) return;
      // Close only the list, not the dialog around it.
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      if (!open) openList();
      else if (event.key === 'ArrowDown') moveTo(activeIndex + 1);
      else if (event.key === 'ArrowUp') moveTo(activeIndex - 1);
      else if (event.key === 'Home') moveTo(0);
      else if (event.key === 'End') moveTo(options.length - 1);
      else choose(activeIndex);
      return;
    }
    if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      handleTypeahead(event.key, event.timeStamp);
    }
  }

  return (
    <div ref={wrapperRef} className={className}>
      <button
        ref={ref}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open ? optionId(activeIndex) : undefined}
        onClick={(event) => {
          event.currentTarget.focus();
          if (open) setOpen(false);
          else openList();
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          setOpen(false);
          onBlur?.();
        }}
        className="nido-input flex cursor-pointer items-center justify-between gap-2 text-left"
      >
        <span className="truncate">{options[selectedIndex]?.label}</span>
        <ChevronDown
          className={cn('h-4 w-4 shrink-0 text-stone-muted transition-transform', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={id}
          popover="manual"
          // Keep focus on the trigger, including when the scrollbar is dragged.
          onMouseDown={(event) => event.preventDefault()}
          className="nido-glass fixed inset-auto m-0 max-h-64 overflow-y-auto rounded-2xl p-1.5 text-stone-ink"
        >
          {options.map((option, index) => {
            const isSelected = index === selectedIndex;
            return (
              <li
                key={option.value}
                id={optionId(index)}
                role="option"
                aria-selected={isSelected}
                onClick={() => choose(index)}
                onMouseEnter={() => setActiveIndex(index)}
                className={cn(
                  'flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-[0.625rem] px-3 text-sm',
                  isSelected && 'font-semibold',
                  index === activeIndex && 'bg-stone-ink/10',
                )}
              >
                <span className="truncate">{option.label}</span>
                {isSelected ? <Check className="h-4 w-4 shrink-0 text-moss-700" aria-hidden="true" /> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
