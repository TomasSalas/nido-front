import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

/** How far the sheet must be dragged down, in px, to close. */
const DISMISS_DISTANCE = 100;

interface ModalDialogProps {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  lightDismiss?: boolean;
  children: ReactNode;
}

/**
 * Accessible native modal <dialog> following Modern Web Guidance:
 * - Uses showModal() without redundant role="dialog" or aria-modal.
 * - Uses level-1 heading referenced by aria-labelledby.
 * - Resets dialog.returnValue on close to prevent stale values.
 * - Supports closedby="any" with pointer-geometry fallback where unsupported.
 */
export function ModalDialog({
  open,
  title,
  description,
  onClose,
  lightDismiss = false,
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !lightDismiss || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [lightDismiss]);

  // Phones show the dialog as a bottom sheet: dragging its header down closes it.
  const dragStart = useRef<number | null>(null);

  function handleDragMove(e: React.PointerEvent) {
    if (dragStart.current === null || !dialogRef.current) return;
    dialogRef.current.style.translate = `0 ${Math.max(0, e.clientY - dragStart.current)}px`;
  }

  function handleDragEnd(e: React.PointerEvent) {
    const dialog = dialogRef.current;
    if (dragStart.current === null || !dialog) return;
    const distance = e.clientY - dragStart.current;
    dragStart.current = null;
    dialog.style.translate = '';
    if (e.type === 'pointerup' && distance > DISMISS_DISTANCE) dialog.close();
  }

  const closedByProps = {
    closedby: lightDismiss ? 'any' : 'closerequest',
  } as Record<string, string>;

  return (
    <dialog
      ref={dialogRef}
      className="nido-dialog"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      {...closedByProps}
    >
      <div
        className="relative flex items-start justify-between gap-4 border-b border-stone-subtle px-6 pb-4 pt-5 max-sm:touch-none max-sm:pt-7"
        onPointerDown={(e) => {
          const onButton = e.target instanceof Element && e.target.closest('button');
          if (onButton || !window.matchMedia('(width < 40rem)').matches) return;
          dragStart.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragEnd}
        onPointerCancel={handleDragEnd}
      >
        <span className="absolute left-1/2 top-2.5 h-1 w-9 -translate-x-1/2 rounded-full bg-stone-ink/20 sm:hidden" aria-hidden="true" />
        <div>
          <h1 id={titleId} className="text-xl font-semibold text-stone-ink">
            {title}
          </h1>
          {description ? (
            <p id={descId} className="mt-1 text-sm leading-relaxed text-stone-muted">
              {description}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar ventana"
          className="-mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-ink/6 text-stone-muted transition-colors hover:bg-stone-subtle hover:text-stone-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="overflow-y-auto px-6 py-5">{children}</div>
    </dialog>
  );
}
