import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

// Native <dialog> modal wrapper following modern web accessibility guidelines:
// - Opened via showModal() so browser manages top layer, inert background, Esc and focus return
// - Uses closedby="any" for light-dismiss, with a coordinate fallback for browsers lacking closedBy
// - No redundant role="dialog" or aria-modal
export default function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'max-w-lg',
  closedBy = 'any',
  children,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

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
    if (!dialog) return undefined;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose?.();
    };

    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  // Fallback light-dismiss for browsers (e.g. Safari) that don't support closedby="any" yet.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || closedBy !== 'any' || 'closedBy' in HTMLDialogElement.prototype) return undefined;

    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onPointerDown = (e) => {
      pressedOutsideRef.current = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutsideRef.current && isOutside(e)) {
        dialog.close();
      }
      pressedOutsideRef.current = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [closedBy]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      closedby={closedBy}
      aria-labelledby={titleId}
      className={`m-auto p-0 bg-transparent border-0 w-[calc(100%-2rem)] ${maxWidth} max-h-[90vh] overflow-visible`}
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-gray-100">
          <div className="min-w-0">
            <h1 id={titleId} className="font-bold text-lg text-[#0A0A0A] leading-snug">
              {title}
            </h1>
            {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close dialog"
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-[#0A0A0A] hover:bg-gray-100 transition-colors flex-shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </dialog>
  );
}
