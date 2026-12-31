
import { Moon, Sun, Palette } from "lucide-react";

export default function Settings({ darkMode, setDarkMode }) {
  return (
    <div className="settings-page">
      <div className="settings-header">
        <p className="eyebrow">PREFERENCES</p>
        <h1>Settings</h1>
        <p>Customize your Organix workspace.</p>
      </div>

      <section className="settings-card">
        <div className="settings-card-heading">
          <Palette size={21} />
          <div>
            <h2>Appearance</h2>
            <p>Personalize how your workspace looks.</p>
          </div>
        </div>

        <div className="setting-option">
          <div className="setting-info">
            {darkMode ? <Moon size={21} /> : <Sun size={21} />}
            <div>
              <h3>Dark Mode</h3>
              <p>Switch between light and dark appearance.</p>
            </div>
          </div>

          <button
            className={`theme-switch ${darkMode ? "enabled" : ""}`}
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle dark mode"
            aria-pressed={darkMode}
          >
            <span />
          </button>
        </div>

        <div className="theme-status">
          Current theme: <strong>{darkMode ? "Dark" : "Light"}</strong>
        </div>
      </section>
    </div>
  );
}
