import { Show, createSignal, onSettled } from "solid-js";

const THEMES = ["system", "light", "dark"] as const;
type Theme = (typeof THEMES)[number];

function getSavedTheme(): Theme {
  const saved = localStorage.getItem("theme");

  switch (saved) {
    case "light":
    case "dark":
      return saved;

    default:
      return "system";
  }
}

function applyTheme(theme: Theme): void {
  if (theme === "system") {
    document.documentElement.removeAttribute("data-theme");
    localStorage.removeItem("theme");
  } else {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }
}

export function ThemeToggleButton() {
  const [theme, setTheme] = createSignal<Theme>("system");
  const [showButton, setShowButton] = createSignal(false);

  onSettled(() => {
    setTheme(getSavedTheme());
    setShowButton(true);
  });

  const cycleTheme = () => {
    const next = THEMES[(THEMES.indexOf(theme()) + 1) % THEMES.length];
    setTheme(next);
    applyTheme(next);
  };

  return (
    <Show when={showButton()}>
      <button onClick={cycleTheme}>{theme().charAt(0).toUpperCase() + theme().slice(1)}</button>
    </Show>
  );
}
