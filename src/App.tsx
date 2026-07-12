import { useState } from "react";
import "./App.css";
import { useMeals } from "./hooks/useMeals";
import { Suggest } from "./components/Suggest";
import { MealList } from "./components/MealList";

type Tab = "suggest" | "list";

function App() {
  const [tab, setTab] = useState<Tab>("suggest");
  const { meals, addMeal, updateMeal, deleteMeal } = useMeals();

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
          <span className="tab-label">マイパターン</span>
          <span className="tab-count">{meals.length}</span>
        </button>
      </nav>

      <main className="app-main">
        {tab === "suggest" ? (
          <Suggest meals={meals} />
        ) : (
          <MealList
            meals={meals}
            onAdd={addMeal}
            onUpdate={updateMeal}
            onDelete={deleteMeal}
          />
        )}
      </main>
    </div>
  );
}

export default App;
