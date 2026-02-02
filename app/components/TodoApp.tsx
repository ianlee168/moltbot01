"use client";

import { useState, useEffect } from "react";

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

type Theme = "light" | "dark" | "system";

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [theme, setTheme] = useState<Theme>("system");
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  // 挂载检测
  useEffect(() => {
    setMounted(true);
  }, []);

  // 从 localStorage 加载主题设置
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  // 主题变化处理
  useEffect(() => {
    localStorage.setItem("theme", theme);
    
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    
    const updateTheme = () => {
      let isDarkMode = false;
      if (theme === "dark") {
        isDarkMode = true;
      } else if (theme === "system") {
        isDarkMode = mediaQuery.matches;
      }
      setIsDark(isDarkMode);
      
      if (isDarkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    };

    updateTheme();
    
    if (theme === "system") {
      mediaQuery.addEventListener("change", updateTheme);
      return () => mediaQuery.removeEventListener("change", updateTheme);
    }
  }, [theme]);

  // 从 localStorage 加载任务
  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) {
      try {
        setTodos(JSON.parse(saved));
      } catch {
        setTodos([]);
      }
    }
  }, []);

  // 保存任务到 localStorage
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (!inputValue.trim()) return;
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
    };
    setTodos([newTodo, ...todos]);
    setInputValue("");
  };

  const toggleTodo = (id: string) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const clearCompleted = () => {
    setTodos(todos.filter((todo) => !todo.completed));
  };

  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  const completedCount = todos.filter((t) => t.completed).length;
  const activeCount = todos.length - completedCount;

  const cycleTheme = () => {
    const themes: Theme[] = ["light", "dark", "system"];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const getThemeIcon = () => {
    if (theme === "light") return "☀️";
    if (theme === "dark") return "🌙";
    return "🖥️";
  };

  const getThemeLabel = () => {
    if (theme === "light") return "浅色";
    if (theme === "dark") return "深色";
    return "跟随系统";
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className={`min-h-screen py-8 px-4 transition-colors duration-300 ${
      isDark 
        ? "bg-gradient-to-br from-gray-900 via-gray-800 to-indigo-950" 
        : "bg-gradient-to-br from-indigo-50 via-white to-purple-50"
    }`}>
      <div className="max-w-xl mx-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between mb-8">
          <div className="text-center flex-1">
            <h1 className={`text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent mb-2`}>
              Todo!ist
            </h1>
            <p className={`transition-colors ${isDark ? "text-gray-400" : "text-gray-500"}`}>
              高效管理你的每一天
            </p>
          </div>
          {/* 主题切换按钮 */}
          <button
            onClick={cycleTheme}
            className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${
              isDark 
                ? "bg-gray-800 hover:bg-gray-700 text-gray-300" 
                : "bg-white hover:bg-gray-50 text-gray-600 shadow-lg shadow-indigo-100/50"
            }`}
            title="点击切换主题"
          >
            <span className="text-xl">{getThemeIcon()}</span>
            <span className="text-xs">{getThemeLabel()}</span>
          </button>
        </div>

        {/* 输入框 */}
        <div className={`rounded-2xl p-2 mb-6 transition-all ${
          isDark 
            ? "bg-gray-800 shadow-xl shadow-black/20" 
            : "bg-white shadow-lg shadow-indigo-100/50"
        }`}>
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTodo()}
              placeholder="添加新任务..."
              className={`flex-1 px-4 py-3 rounded-xl border-0 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all ${
                isDark 
                  ? "bg-gray-700 text-gray-100 placeholder:text-gray-500 focus:bg-gray-600" 
                  : "bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:bg-white"
              }`}
            />
            <button
              onClick={addTodo}
              disabled={!inputValue.trim()}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 active:scale-95"
            >
              添加
            </button>
          </div>
        </div>

        {/* 过滤器 */}
        {todos.length > 0 && (
          <div className="flex justify-center gap-2 mb-6">
            {(["all", "active", "completed"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  filter === f
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                    : isDark
                      ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                      : "bg-white text-gray-600 hover:bg-gray-100"
                }`}
              >
                {f === "all" ? "全部" : f === "active" ? "进行中" : "已完成"}
              </button>
            ))}
          </div>
        )}

        {/* 任务列表 */}
        <div className="space-y-3">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-12">
              <div className={`w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center transition-colors ${
                isDark 
                  ? "bg-gradient-to-br from-gray-700 to-gray-800" 
                  : "bg-gradient-to-br from-indigo-100 to-purple-100"
              }`}>
                <svg
                  className={`w-10 h-10 ${isDark ? "text-gray-500" : "text-indigo-400"}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <p className={isDark ? "text-gray-500" : "text-gray-400"}>
                {todos.length === 0 ? "还没有任务，添加一个吧！" : "没有符合条件的任务"}
              </p>
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className={`group rounded-xl p-4 transition-all border ${
                  isDark 
                    ? `bg-gray-800 border-gray-700 hover:border-indigo-500/30 hover:shadow-lg hover:shadow-black/20 ${todo.completed ? "opacity-50" : ""}`
                    : `bg-white border-transparent hover:border-indigo-100 hover:shadow-md shadow-sm ${todo.completed ? "opacity-60" : ""}`
                }`}
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                      todo.completed
                        ? "bg-gradient-to-r from-indigo-600 to-purple-600 border-indigo-600"
                        : isDark
                          ? "border-gray-500 hover:border-indigo-400"
                          : "border-gray-300 hover:border-indigo-400"
                    }`}
                  >
                    {todo.completed && (
                      <svg
                        className="w-4 h-4 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </button>
                  <span
                    className={`flex-1 transition-all ${
                      todo.completed 
                        ? "line-through text-gray-400" 
                        : isDark 
                          ? "text-gray-200" 
                          : "text-gray-700"
                    }`}
                  >
                    {todo.text}
                  </span>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className={`opacity-0 group-hover:opacity-100 p-2 rounded-lg transition-all ${
                      isDark 
                        ? "text-gray-500 hover:text-red-400 hover:bg-red-900/20" 
                        : "text-gray-400 hover:text-red-500 hover:bg-red-50"
                    }`}
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* 底部统计 */}
        {todos.length > 0 && (
          <div className={`mt-8 flex items-center justify-between text-sm rounded-xl p-4 transition-colors ${
            isDark 
              ? "bg-gray-800/50 text-gray-400" 
              : "bg-white/50 text-gray-500"
          }`}>
            <span>
              {activeCount} 个待办 · {completedCount} 个已完成
            </span>
            {completedCount > 0 && (
              <button
                onClick={clearCompleted}
                className="text-red-500 hover:text-red-600 hover:underline transition-all"
              >
                清除已完成
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
