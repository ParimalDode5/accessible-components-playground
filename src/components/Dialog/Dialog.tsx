import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { getFocusableElements } from "../../utils/focusable";
import "./Dialog.css";

export type DialogProps = {
  /** Visible label on the button that opens the dialog. */
  triggerLabel: string;
  /** Accessible name for the dialog (aria-labelledby). */
  title: string;
  /** Supporting text (aria-describedby). */
  description: string;
  /** Main dialog body below the description. */
  children?: ReactNode;
};

/**
 * Modal dialog with WAI-ARIA dialog pattern:
 * - Focus moves into the dialog on open and returns to the trigger on close.
 * - Tab / Shift+Tab cycle within the dialog while open.
 * - Escape and overlay click dismiss without leaving a keyboard trap.
 */
export function Dialog({
  triggerLabel,
  title,
  description,
  children,
}: DialogProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  const closeDialog = useCallback(() => {
    setOpen(false);
  }, []);

  const openDialog = useCallback(() => {
    setOpen(true);
  }, []);

  // Move focus into the dialog and trap Tab navigation while open.
  useEffect(() => {
    if (!open) {
      return;
    }

    const panel = panelRef.current;
    const trigger = triggerRef.current;
    if (!panel) {
      return;
    }

    const focusables = getFocusableElements(panel);
    const firstFocusable = focusables[0] ?? panel;
    firstFocusable.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDialog();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const currentFocusables = getFocusableElements(panel);
      if (currentFocusables.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = currentFocusables[0];
      const last = currentFocusables[currentFocusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      // Keep the element reference from the opening interaction so focus is
      // restored predictably when this modal is removed from the DOM.
      trigger?.focus();
    };
  }, [open, closeDialog]);

  const handleOverlayPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (event.target === overlayRef.current) {
      closeDialog();
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="dialog-trigger"
        onClick={openDialog}
        aria-haspopup="dialog"
      >
        {triggerLabel}
      </button>

      {open &&
        createPortal(
          <div
            ref={overlayRef}
            className="dialog-overlay"
            onPointerDown={handleOverlayPointerDown}
          >
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={descriptionId}
              className="dialog-panel"
              tabIndex={-1}
            >
              <h2 id={titleId} className="dialog-title">
                {title}
              </h2>
              <p id={descriptionId} className="dialog-description">
                {description}
              </p>
              {children}
              <div className="dialog-actions">
                <button
                  type="button"
                  className="dialog-close"
                  onClick={closeDialog}
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
