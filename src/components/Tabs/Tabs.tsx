import {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import "./Tabs.css";

type TabsContextValue = {
  selectedId: string;
  selectTab: (tabId: string) => void;
  registerTab: (tabId: string, element: HTMLButtonElement | null) => void;
  getTabIds: () => string[];
  baseId: string;
};

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(): TabsContextValue {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error("Tabs components must be used within <Tabs>");
  }
  return context;
}

export type TabsProps = {
  /** id of the tab selected on first render */
  defaultSelectedId: string;
  children: ReactNode;
};

export function Tabs({ defaultSelectedId, children }: TabsProps) {
  const baseId = useId();
  const [selectedId, setSelectedId] = useState(defaultSelectedId);
  const tabsRef = useRef<Map<string, HTMLButtonElement>>(new Map());

  const registerTab = useCallback(
    (tabId: string, element: HTMLButtonElement | null) => {
      if (element) {
        tabsRef.current.set(tabId, element);
      } else {
        tabsRef.current.delete(tabId);
      }
    },
    [],
  );

  const getTabIds = useCallback(() => Array.from(tabsRef.current.keys()), []);

  const selectTab = useCallback((tabId: string) => {
    setSelectedId(tabId);
    tabsRef.current.get(tabId)?.focus();
  }, []);

  const value = useMemo(
    () => ({
      selectedId,
      selectTab,
      registerTab,
      getTabIds,
      baseId,
    }),
    [selectedId, selectTab, registerTab, getTabIds, baseId],
  );

  return (
    <TabsContext.Provider value={value}>
      <div className="tabs">{children}</div>
    </TabsContext.Provider>
  );
}

export type TabListProps = {
  children: ReactNode;
  /** Accessible name for the tab list. */
  "aria-label"?: string;
};

/** Keyboard roving tabindex container (APG tabs pattern). */
export function TabList({ children, "aria-label": ariaLabel }: TabListProps) {
  const { getTabIds, selectTab, selectedId } = useTabsContext();

  const focusTabByIndex = (index: number) => {
    const ids = getTabIds();
    if (ids.length === 0) {
      return;
    }
    const wrapped =
      ((index % ids.length) + ids.length) % ids.length;
    selectTab(ids[wrapped]);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const ids = getTabIds();
    const currentIndex = ids.indexOf(selectedId);
    if (currentIndex === -1) {
      return;
    }

    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        focusTabByIndex(currentIndex + 1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        focusTabByIndex(currentIndex - 1);
        break;
      case "Home":
        event.preventDefault();
        focusTabByIndex(0);
        break;
      case "End":
        event.preventDefault();
        focusTabByIndex(ids.length - 1);
        break;
      default:
        break;
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel ?? "Sections"}
      className="tabs-list"
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
}

export type TabProps = {
  id: string;
  panelId: string;
  children: ReactNode;
};

export function Tab({ id, panelId, children }: TabProps) {
  const { selectedId, selectTab, registerTab, baseId } = useTabsContext();
  const isSelected = selectedId === id;
  const tabDomId = `${baseId}-tab-${id}`;

  return (
    <button
      ref={(node) => registerTab(id, node)}
      type="button"
      role="tab"
      id={tabDomId}
      className="tabs-tab"
      aria-selected={isSelected}
      aria-controls={panelId}
      tabIndex={isSelected ? 0 : -1}
      onClick={() => selectTab(id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectTab(id);
        }
      }}
    >
      {children}
    </button>
  );
}

export type TabPanelProps = {
  id: string;
  tabId: string;
  title: string;
  children: ReactNode;
};

export function TabPanel({ id, tabId, title, children }: TabPanelProps) {
  const { selectedId, baseId } = useTabsContext();
  const isSelected = selectedId === tabId;
  const tabDomId = `${baseId}-tab-${tabId}`;

  return (
    <div
      role="tabpanel"
      id={id}
      className="tabs-panel"
      aria-labelledby={tabDomId}
      hidden={!isSelected}
      tabIndex={0}
    >
      <h3 className="tabs-panel-title">{title}</h3>
      {children}
    </div>
  );
}
