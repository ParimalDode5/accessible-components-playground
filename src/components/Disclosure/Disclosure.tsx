import { useCallback, useId, useState, type ReactNode } from "react";
import "./Disclosure.css";

export type DisclosureProps = {
  /** Button label; also used as the accessible name of the control. */
  title: string;
  /** Content revealed when expanded. */
  children: ReactNode;
  /** Whether the section starts expanded. */
  defaultOpen?: boolean;
};

/**
 * Single-section disclosure (accordion item) using a native button trigger.
 * Native buttons supply Enter and Space activation per APG button semantics.
 */
export function Disclosure({
  title,
  children,
  defaultOpen = false,
}: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const triggerId = useId();

  const toggle = useCallback(() => {
    setOpen((previous) => !previous);
  }, []);

  return (
    <section className="disclosure">
      <button
        type="button"
        id={triggerId}
        className="disclosure-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        <span>{title}</span>
        <svg
          className="disclosure-icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path
            fill="currentColor"
            d="M12 15.5 6 9.5h12z"
          />
        </svg>
      </button>
      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        className="disclosure-panel"
        data-open={open}
        hidden={!open}
      >
        {children}
      </div>
    </section>
  );
}
