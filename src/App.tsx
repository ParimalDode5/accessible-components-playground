import { Dialog } from "./components/Dialog";
import { Disclosure } from "./components/Disclosure";
import { Tab, TabList, TabPanel, Tabs } from "./components/Tabs";
import "./App.css";

const tabs = [
  {
    id: "overview",
    label: "Overview",
    title: "Overview",
    content: "FlyRank helps teams surface useful content with a focused, accessible interface.",
  },
  {
    id: "keyboard",
    label: "Keyboard support",
    title: "Keyboard support",
    content: "Use the arrow keys to move between tabs, or Home and End to jump to the first and last tab.",
  },
  {
    id: "semantics",
    label: "ARIA semantics",
    title: "ARIA semantics",
    content: "Each tab is programmatically connected to its panel through matching ARIA IDs.",
  },
] as const;

function App() {
  return (
    <main className="playground">
      <header className="page-header">
        <p className="eyebrow">FlyRank frontend assignment</p>
        <h1>Accessible components, built from first principles.</h1>
        <p className="intro">
          A small React playground demonstrating keyboard-friendly, semantic UI
          patterns without a component library.
        </p>
      </header>

      <div className="component-grid">
        <section className="component-card" aria-labelledby="dialog-heading">
          <div className="section-heading">
            <p className="section-number">01</p>
            <h2 id="dialog-heading">Modal dialog</h2>
          </div>
          <p className="section-description">
            Open the dialog, then use Tab, Shift + Tab, Escape, or its close
            button to explore its keyboard behavior.
          </p>
          <Dialog
            triggerLabel="Open dialog"
            title="Confirm your workspace settings"
            description="This dialog keeps focus within its boundaries until you close it."
          >
            <p className="dialog-content">
              Press Escape or choose Close when you are ready to return to the
              trigger button.
            </p>
          </Dialog>
        </section>

        <section className="component-card" aria-labelledby="tabs-heading">
          <div className="section-heading">
            <p className="section-number">02</p>
            <h2 id="tabs-heading">Tabs</h2>
          </div>
          <p className="section-description">
            The selected tab is the only stop in the tab order; arrow keys move
            and activate tabs.
          </p>
          <Tabs defaultSelectedId="overview">
            <TabList aria-label="Accessibility topics">
              {tabs.map((tab) => (
                <Tab
                  key={tab.id}
                  id={tab.id}
                  panelId={`${tab.id}-panel`}
                >
                  {tab.label}
                </Tab>
              ))}
            </TabList>
            {tabs.map((tab) => (
              <TabPanel
                key={tab.id}
                id={`${tab.id}-panel`}
                tabId={tab.id}
                title={tab.title}
              >
                <p>{tab.content}</p>
              </TabPanel>
            ))}
          </Tabs>
        </section>

        <section
          className="component-card component-card-wide"
          aria-labelledby="disclosure-heading"
        >
          <div className="section-heading">
            <p className="section-number">03</p>
            <h2 id="disclosure-heading">Disclosure</h2>
          </div>
          <p className="section-description">
            Native buttons provide Enter and Space support, while ARIA exposes
            the expanded state and linked content.
          </p>
          <div className="disclosure-list">
            <Disclosure title="What happens when I expand this section?">
              The content becomes available to everyone, and the button updates
              its aria-expanded value to communicate the new state.
            </Disclosure>
            <Disclosure title="Why use a button for the trigger?">
              Buttons already have reliable keyboard behavior and announce
              themselves correctly to assistive technologies.
            </Disclosure>
          </div>
        </section>
      </div>
    </main>
  );
}

export default App;
