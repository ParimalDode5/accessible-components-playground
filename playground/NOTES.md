# Manual components vs. shadcn/ui

## What was installed

shadcn/ui was initialized for the Vite project with its **Radix UI** component base. The generated sources are intentionally committed as application code, not imported from a black-box package:

- `src/components/ui/dialog.tsx`
- `src/components/ui/tabs.tsx`
- `src/components/ui/button.tsx` (a dependency of the generated dialog)

The shadcn CLI also added Tailwind CSS, the `@/` import alias, `radix-ui`, `lucide-react`, and the class-name utilities used by the generated sources.

## What the manual implementation got right

The handwritten components established the important foundations:

- The dialog has a labelled, described modal surface; opens from a button; closes with Escape and overlay interaction; traps Tab focus; and returns focus to its trigger.
- The tabs use `tablist`, `tab`, and `tabpanel` relationships, roving tab stops, one visible panel, and the requested keyboard commands.
- The disclosure uses the correct native button semantics with `aria-expanded` and `aria-controls`.

## What shadcn/Radix handles that I missed

### Dialog

The local dialog implements a useful focus loop, but the generated `DialogPrimitive` supplies a more complete modal system:

- **Background isolation and scroll locking.** Radix makes the rest of the page non-interactive while a modal is active and prevents background scrolling. The handwritten version only visually covers the page, so background content is not made inert for all interaction methods.
- **Robust outside-interaction handling.** Radix distinguishes pointer-down-outside, focus-outside, and other interactions, and exposes cancellation hooks. The hand-built overlay check only handles a pointer event whose target is exactly the overlay.
- **Nested-dialog and portal edge cases.** Radix coordinates focus guards, portals, stacking, and restoration when dialogs are nested or the DOM changes. The local loop is appropriate for one simple dialog but is not a general modal manager.
- **Configurable focus lifecycle.** Radix exposes `onOpenAutoFocus` and `onCloseAutoFocus`, allowing consumers to redirect or cancel default focus moves. The local version always selects the first focusable descendant and always returns to the original trigger.
- **Accessible-name guardrails.** `DialogTitle` and `DialogDescription` form the expected semantic structure and Radix provides development-time warnings when required accessible content is missing. The handwritten API relies on every consumer passing suitable strings.

### Tabs

The handwritten Tabs cover the stated keyboard requirements. Radix extends them with behavior that becomes important in reusable components:

- **Orientation, direction, and disabled-tab support.** The primitive handles horizontal/vertical layouts, RTL arrow-key behavior, and skips disabled controls. The manual component assumes a horizontal left-to-right list with all tabs enabled.
- **Activation modes.** Radix supports automatic and manual activation as a component-level choice. The local implementation always activates when focus moves.
- **Stable registration and generated relationships.** Radix manages tab/panel IDs and its roving-focus collection as tabs mount, unmount, reorder, or become disabled. The local map works for the static example but would need more work for those cases.
- **State hooks for styling.** The generated source provides `data-state`, `data-orientation`, and slot attributes, letting CSS react to component state without duplicating logic.

## What shadcn does *not* solve automatically

shadcn is copied source plus styling conventions; accessibility still depends on how it is used. Consumers must provide meaningful trigger text, dialog titles/descriptions, tab labels, readable focus styles, and test their own custom content. Its generated code should still be read and reviewed—especially after upgrades.

## Verification

- [x] `npm run build` passes with strict TypeScript.
- [x] `npm run lint` passes.
- [x] Generated Dialog and Tabs source reviewed and compared with the manual components.
