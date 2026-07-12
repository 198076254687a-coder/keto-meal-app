import { useState } from "react";
import "./App.css";
import { useMeals } from "./hooks/useMeals";
import { useProfile } from "./hooks/useProfile";
import { useDiary } from "./hooks/useDiary";
import { Suggest } from "./components/Suggest";
import { MealList } from "./components/MealList";
import { Diary } from "./components/Diary";
import { Settings } from "./components/Settings";
import { calcTargets } from "./utils/nutrition";

type Tab = "suggest" | "list" | "diary" | "settings";

function App() {
  const [tab, setTab] = useState<Tab>("suggest");
  const { meals, addMeal, updateMeal, deleteMeal } = useMeals();
  const { profile, updateProfile } = useProfile();
  const { entries, addEntry, removeEntry } = useDiary();
  const targets = calcTargets(profile);

  return (
    <div className="app">
      <header className="app-header">
        <h1>今日は何食べる?</h1>
        <p className="app-subtitle">ケト寄り・高たんぱく食のパターン提案</p>
      </header>

      <nav className="tab-nav">
        <button
          className={`tab-btn ${tab === "suggest" ? "tab-btn-active" : ""}`}
          onClick={() => setTab("suggest")}
        >
          <span className="tab-label">提案</span>
        </button>
        <button
          className={`tab-btn ${tab === "list" ? "tab-btn-active" : ""}`}
          onClick={() => setTab("list")}
        >
          <span className="tab-label">パターン</span>
          <span className="tab-count">{meals.length}</span>
        </button>
        <button
          className={`tab-btn ${tab === "diary" ? "tab-btn-active" : ""}`}
          onClick={() => setTab("diary")}
        >
          <span className="tab-label">日記</span>
        </button>
        <button
          className={`tab-btn ${tab === "settings" ? "tab-btn-active" : ""}`}
          onClick={() => setTab("settings")}
        >
          <span className="tab-label">設定</span>
        </button>
      </nav>

      <main className="app-main">
        {tab === "suggest" ? (
          <Suggest meals={meals} entries={entries} targets={targets} onLog={addEntry} />
        ) : null}
        {tab === "list" ? (
          <MealList
            meals={meals}
            onAdd={addMeal}
            onUpdate={updateMeal}
            onDelete={deleteMeal}
          />
        ) : null}
        {tab === "diary" ? (
          <Diary
            meals={meals}
            profile={profile}
            entries={entries}
            onAdd={addEntry}
            onRemove={removeEntry}
          />
        ) : null}
        {tab === "settings" ? (
          <Settings profile={profile} onChange={updateProfile} />
        ) : null}
      </main>
    </div>
  );
}

export default App;
