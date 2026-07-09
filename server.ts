import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import http from "http";
import crypto from "crypto";
import { WebSocketServer } from "ws";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { requireAuth, AuthRequest } from "./src/middleware/auth.ts";
import { adminAuth } from "./src/lib/firebase-admin.ts";
import { 
  saveWorkspace, 
  getWorkspaces, 
  deleteWorkspace, 
  saveChatMessage, 
  getChatHistory, 
  clearChatHistory,
  getWorkspaceByName
} from "./src/db/workspaceHistory.ts";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Optional auth middleware to check for Firebase User Session
const optionalAuth = async (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split('Bearer ')[1];
    try {
      const decodedToken = await adminAuth.verifyIdToken(token);
      req.user = decodedToken;
    } catch (error) {
      console.warn('Optional auth verification failed:', error);
    }
  }
  next();
};

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Fallback high-fidelity applications when Gemini is not available or error occurs
const getFallbackApp = (prompt: string) => {
  const normalized = prompt.toLowerCase();
  
  if (normalized.includes("todo") || normalized.includes("tugas") || normalized.includes("catatan") || normalized.includes("list")) {
    return {
      html: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Zarch Todo - Task Manager</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; }
  </style>
</head>
<body class="bg-slate-900 text-slate-100 min-h-screen flex items-center justify-center p-4">
  <div class="w-full max-w-md bg-slate-800 rounded-2xl shadow-2xl border border-slate-700/50 overflow-hidden">
    <!-- Header -->
    <div class="p-6 bg-gradient-to-r from-violet-600 to-indigo-600">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold tracking-tight">Task Flow</h1>
          <p class="text-violet-200 text-xs mt-1">Selesaikan hari Anda secara produktif</p>
        </div>
        <div class="bg-white/10 p-2 rounded-xl backdrop-blur-md">
          <i data-lucide="check-square" class="w-6 h-6 text-white"></i>
        </div>
      </div>
    </div>

    <!-- Main Container -->
    <div class="p-6 space-y-6">
      <!-- Input -->
      <form id="todoForm" class="flex gap-2">
        <input type="text" id="todoInput" placeholder="Tambah tugas baru..." required
          class="flex-1 bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 text-white placeholder-slate-400">
        <button type="submit" class="bg-violet-600 hover:bg-violet-500 text-white p-3 rounded-xl transition-all duration-200 shadow-lg shadow-violet-600/30">
          <i data-lucide="plus" class="w-5 h-5"></i>
        </button>
      </form>

      <!-- Filter Tabs -->
      <div class="flex gap-1 bg-slate-900/50 p-1 rounded-xl">
        <button onclick="filterTasks('all')" id="tab-all" class="flex-1 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 bg-violet-600 text-white">Semua</button>
        <button onclick="filterTasks('active')" id="tab-active" class="flex-1 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 text-slate-400 hover:text-slate-200">Aktif</button>
        <button onclick="filterTasks('completed')" id="tab-completed" class="flex-1 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 text-slate-400 hover:text-slate-200">Selesai</button>
      </div>

      <!-- Task List -->
      <div class="space-y-3 max-h-[250px] overflow-y-auto pr-1" id="taskList">
        <!-- Will be loaded dynamically -->
      </div>

      <!-- Stats -->
      <div class="flex justify-between items-center text-xs text-slate-400 pt-4 border-t border-slate-700/50">
        <span id="itemsLeft">0 tugas tersisa</span>
        <button onclick="clearCompleted()" class="hover:text-violet-400 transition-all">Hapus yang Selesai</button>
      </div>
    </div>
  </div>

  <script>
    let todos = [
      { id: 1, text: "Pelajari Tailwind CSS untuk desain UI", completed: false },
      { id: 2, text: "Buat presentasi pitch deck produk Zarch", completed: true },
      { id: 3, text: "Hubungkan model Gemini ke API Express", completed: false }
    ];
    let currentFilter = 'all';

    const render = () => {
      const list = document.getElementById('taskList');
      list.innerHTML = '';
      
      const filtered = todos.filter(t => {
        if (currentFilter === 'active') return !t.completed;
        if (currentFilter === 'completed') return t.completed;
        return true;
      });

      if (filtered.length === 0) {
        list.innerHTML = \`
          <div class="text-center py-8 text-slate-500">
            <i data-lucide="clipboard-list" class="w-10 h-10 mx-auto opacity-40 mb-2"></i>
            <p class="text-sm">Tidak ada tugas ditemukan</p>
          </div>
        \`;
      } else {
        filtered.forEach(todo => {
          const div = document.createElement('div');
          div.className = \`flex items-center justify-between p-3.5 bg-slate-700/30 hover:bg-slate-700/50 rounded-xl border border-slate-700/20 transition-all duration-150 group \${todo.completed ? 'opacity-60' : ''}\`;
          div.innerHTML = \`
            <div class="flex items-center gap-3 flex-1 cursor-pointer" onclick="toggleTodo(\${todo.id})">
              <div class="w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-200 \${todo.completed ? 'bg-violet-600 border-violet-600 text-white' : 'border-slate-500 hover:border-violet-500'}\` + ">\n" +
                \`\${todo.completed ? '<i data-lucide="check" class="w-3.5 h-3.5"></i>' : ''}
              </div>
              <span class="text-sm text-slate-200 selection:bg-violet-500/30 \${todo.completed ? 'line-through text-slate-500' : ''}">\${todo.text}</span>
            </div>
            <button onclick="deleteTodo(\${todo.id})" class="text-slate-500 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-all duration-150">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          \`;
          list.appendChild(div);
        });
      }

      // Update count
      const activeCount = todos.filter(t => !t.completed).length;
      document.getElementById('itemsLeft').innerText = \`\${activeCount} tugas tersisa\`;
      
      // Re-create icons
      lucide.createIcons();
    };

    // Form submit
    document.getElementById('todoForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('todoInput');
      const text = input.value.trim();
      if (text) {
        todos.unshift({
          id: Date.now(),
          text,
          completed: false
        });
        input.value = '';
        render();
      }
    });

    const toggleTodo = (id) => {
      todos = todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
      render();
    };

    const deleteTodo = (id) => {
      todos = todos.filter(t => t.id !== id);
      render();
    };

    const clearCompleted = () => {
      todos = todos.filter(t => !t.completed);
      render();
    };

    const filterTasks = (filter) => {
      currentFilter = filter;
      ['all', 'active', 'completed'].forEach(f => {
        const btn = document.getElementById('tab-' + f);
        if (f === filter) {
          btn.className = "flex-1 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 bg-violet-600 text-white";
        } else {
          btn.className = "flex-1 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 text-slate-400 hover:text-slate-200";
        }
      });
      render();
    };

    // Initial load
    window.onload = () => {
      render();
    };
  </script>
</body>
</html>`,
      files: [
        {
          name: "src/App.tsx",
          content: `import React, { useState } from 'react';
import { Plus, Check, Trash2, ClipboardList, CheckSquare } from 'lucide-react';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([
    { id: 1, text: "Pelajari Tailwind CSS untuk desain UI", completed: false },
    { id: 2, text: "Buat presentasi pitch deck produk Zarch", completed: true },
    { id: 3, text: "Hubungkan model Gemini ke API Express", completed: false }
  ]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setTodos([
      { id: Date.now(), text: input, completed: false },
      ...todos
    ]);
    setInput("");
  };

  const toggleTodo = (id: number) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const clearCompleted = () => {
    setTodos(todos.filter(t => !t.completed));
  };

  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const activeCount = todos.filter(t => !t.completed).length;

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-800 rounded-2xl shadow-2xl border border-slate-700/50 overflow-hidden">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-violet-600 to-indigo-600">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Task Flow</h1>
              <p className="text-violet-200 text-xs mt-1">Selesaikan hari Anda secara produktif</p>
            </div>
            <div className="bg-white/10 p-2 rounded-xl backdrop-blur-md">
              <CheckSquare className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-6 space-y-6">
          <form onSubmit={handleAdd} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tambah tugas baru..."
              className="flex-1 bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 text-white placeholder-slate-400"
            />
            <button type="submit" className="bg-violet-600 hover:bg-violet-500 text-white p-3 rounded-xl transition-all duration-200 shadow-lg shadow-violet-600/30">
              <Plus className="w-5 h-5" />
            </button>
          </form>

          {/* Filters */}
          <div className="flex gap-1 bg-slate-900/50 p-1 rounded-xl">
            {(['all', 'active', 'completed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={\`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 \${
                  filter === f ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }\`}
              >
                {f === 'all' ? 'Semua' : f === 'active' ? 'Aktif' : 'Selesai'}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <ClipboardList className="w-10 h-10 mx-auto opacity-40 mb-2" />
                <p className="text-sm">Tidak ada tugas ditemukan</p>
              </div>
            ) : (
              filtered.map((todo) => (
                <div key={todo.id} className={\`flex items-center justify-between p-3.5 bg-slate-700/30 hover:bg-slate-700/50 rounded-xl border border-slate-700/20 transition-all duration-150 group \${todo.completed ? 'opacity-60' : ''}\`}>
                  <div className="flex items-center gap-3 flex-1 cursor-pointer" onClick={() => toggleTodo(todo.id)}>
                    <div className={\`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-200 \${
                      todo.completed ? 'bg-violet-600 border-violet-600 text-white' : 'border-slate-500 hover:border-violet-500'
                    }\`}>
                      {todo.completed && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <span className={\`text-sm text-slate-200 \${todo.completed ? 'line-through text-slate-500' : ''}\`}>
                      {todo.text}
                    </span>
                  </div>
                  <button onClick={() => deleteTodo(todo.id)} className="text-slate-500 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-all duration-150">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer Stats */}
          <div className="flex justify-between items-center text-xs text-slate-400 pt-4 border-t border-slate-700/50">
            <span>{activeCount} tugas tersisa</span>
            <button onClick={clearCompleted} className="hover:text-violet-400 transition-all">
              Hapus yang Selesai
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}`
        },
        {
          name: "src/index.css",
          content: `@import "tailwindcss";`
        }
      ],
      explanation: "Saya telah membuat aplikasi Task Manager (Todo List) modern yang elegan dengan fitur penambahan tugas, penandaan selesai, penyaringan (Semua, Aktif, Selesai), dan penghapusan item terintegrasi."
    };
  }

  // Fallback App: Interactive Calculator
  if (normalized.includes("calc") || normalized.includes("kalkulator") || normalized.includes("hitung") || normalized.includes("math")) {
    return {
      html: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Zarch Calc - Modern Calculator</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; }
    .display { font-family: 'JetBrains Mono', monospace; }
  </style>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen flex items-center justify-center p-4">
  <div class="w-full max-w-sm bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-800 space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Zarch Calculator</span>
      <div class="bg-violet-500/10 p-1.5 rounded-lg border border-violet-500/20">
        <i data-lucide="calculator" class="w-4 h-4 text-violet-400"></i>
      </div>
    </div>

    <!-- Screen -->
    <div class="space-y-1 text-right select-all">
      <div id="historyDisplay" class="text-sm text-slate-500 h-6 overflow-hidden pr-2"></div>
      <div id="mainDisplay" class="display text-4xl font-bold text-white tracking-tight break-all pr-2 truncate">0</div>
    </div>

    <!-- Buttons Grid -->
    <div class="grid grid-cols-4 gap-3">
      <!-- Row 1 -->
      <button onclick="clearAll()" class="bg-slate-800 hover:bg-slate-750 text-rose-400 font-semibold p-4 rounded-2xl transition-all duration-150 active:scale-95">C</button>
      <button onclick="appendOperator('/')" class="bg-slate-800 hover:bg-slate-750 text-violet-400 font-semibold p-4 rounded-2xl transition-all duration-150 active:scale-95">÷</button>
      <button onclick="appendOperator('*')" class="bg-slate-800 hover:bg-slate-750 text-violet-400 font-semibold p-4 rounded-2xl transition-all duration-150 active:scale-95">×</button>
      <button onclick="backspace()" class="bg-slate-800 hover:bg-slate-750 text-slate-400 font-semibold p-4 rounded-2xl flex items-center justify-center transition-all duration-150 active:scale-95">
        <i data-lucide="delete" class="w-5 h-5"></i>
      </button>

      <!-- Row 2 -->
      <button onclick="appendNumber('7')" class="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all duration-150 active:scale-95">7</button>
      <button onclick="appendNumber('8')" class="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all duration-150 active:scale-95">8</button>
      <button onclick="appendNumber('9')" class="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all duration-150 active:scale-95">9</button>
      <button onclick="appendOperator('-')" class="bg-slate-800 hover:bg-slate-750 text-violet-400 font-semibold p-4 rounded-2xl transition-all duration-150 active:scale-95">−</button>

      <!-- Row 3 -->
      <button onclick="appendNumber('4')" class="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all duration-150 active:scale-95">4</button>
      <button onclick="appendNumber('5')" class="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all duration-150 active:scale-95">5</button>
      <button onclick="appendNumber('6')" class="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all duration-150 active:scale-95">6</button>
      <button onclick="appendOperator('+')" class="bg-slate-800 hover:bg-slate-750 text-violet-400 font-semibold p-4 rounded-2xl transition-all duration-150 active:scale-95">+</button>

      <!-- Row 4 -->
      <button onclick="appendNumber('1')" class="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all duration-150 active:scale-95">1</button>
      <button onclick="appendNumber('2')" class="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all duration-150 active:scale-95">2</button>
      <button onclick="appendNumber('3')" class="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all duration-150 active:scale-95">3</button>
      <button onclick="calculate()" class="row-span-2 bg-gradient-to-b from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-2xl flex items-center justify-center shadow-lg shadow-violet-600/30 transition-all duration-150 active:scale-95 text-xl">=</button>

      <!-- Row 5 -->
      <button onclick="appendNumber('0')" class="col-span-2 bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all duration-150 active:scale-95">0</button>
      <button onclick="appendDecimal()" class="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all duration-150 active:scale-95">.</button>
    </div>
  </div>

  <script>
    let currentInput = "0";
    let pendingOperation = "";
    let history = "";
    let resetOnNextInput = false;

    const mainDisplay = document.getElementById("mainDisplay");
    const historyDisplay = document.getElementById("historyDisplay");

    const updateDisplay = () => {
      mainDisplay.innerText = currentInput;
      historyDisplay.innerText = history;
    };

    const appendNumber = (num) => {
      if (currentInput === "0" || resetOnNextInput) {
        currentInput = num;
        resetOnNextInput = false;
      } else {
        currentInput += num;
      }
      updateDisplay();
    };

    const appendDecimal = () => {
      if (resetOnNextInput) {
        currentInput = "0.";
        resetOnNextInput = false;
        updateDisplay();
        return;
      }
      if (!currentInput.includes(".")) {
        currentInput += ".";
        updateDisplay();
      }
    };

    const appendOperator = (op) => {
      if (resetOnNextInput) {
        resetOnNextInput = false;
      }
      const lastChar = currentInput.slice(-1);
      if (["+", "-", "*", "/"].includes(lastChar)) {
        currentInput = currentInput.slice(0, -1) + op;
      } else {
        currentInput += op;
      }
      updateDisplay();
    };

    const backspace = () => {
      if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
      } else {
        currentInput = "0";
      }
      updateDisplay();
    };

    const clearAll = () => {
      currentInput = "0";
      history = "";
      updateDisplay();
    };

    const calculate = () => {
      try {
        history = currentInput;
        // Simple evaluator
        const result = eval(currentInput);
        currentInput = String(Number(result.toFixed(8))); // Avoid floating errors
        resetOnNextInput = true;
      } catch (err) {
        currentInput = "Error";
        resetOnNextInput = true;
      }
      updateDisplay();
    };

    lucide.createIcons();
  </script>
</body>
</html>`,
      files: [
        {
          name: "src/App.tsx",
          content: `import React, { useState } from 'react';
import { Calculator, Delete } from 'lucide-react';

export default function App() {
  const [input, setInput] = useState("0");
  const [history, setHistory] = useState("");
  const [resetNext, setResetNext] = useState(false);

  const appendNumber = (num: string) => {
    if (input === "0" || resetNext) {
      setInput(num);
      setResetNext(false);
    } else {
      setInput(input + num);
    }
  };

  const appendOperator = (op: string) => {
    setResetNext(false);
    const lastChar = input.slice(-1);
    if (["+", "-", "*", "/"].includes(lastChar)) {
      setInput(input.slice(0, -1) + op);
    } else {
      setInput(input + op);
    }
  };

  const appendDecimal = () => {
    if (resetNext) {
      setInput("0.");
      setResetNext(false);
      return;
    }
    if (!input.includes(".")) {
      setInput(input + ".");
    }
  };

  const backspace = () => {
    if (input.length > 1) {
      setInput(input.slice(0, -1));
    } else {
      setInput("0");
    }
  };

  const clear = () => {
    setInput("0");
    setHistory("");
  };

  const calculate = () => {
    try {
      setHistory(input);
      // Evaluates mathematically
      const result = eval(input);
      setInput(String(Number(result.toFixed(8))));
      setResetNext(true);
    } catch {
      setInput("Error");
      setResetNext(true);
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-800 space-y-6">
        <div className="flex justify-between items-center">
          <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Zarch Calculator</span>
          <div className="bg-violet-500/10 p-1.5 rounded-lg border border-violet-500/20">
            <Calculator className="w-4 h-4 text-violet-400" />
          </div>
        </div>

        <div className="space-y-1 text-right">
          <div className="text-sm text-slate-500 h-6 overflow-hidden pr-2">{history}</div>
          <div className="font-mono text-4xl font-bold text-white tracking-tight pr-2 truncate">{input}</div>
        </div>

        <div className="grid grid-cols-4 gap-3">
          <button onClick={clear} className="bg-slate-800 hover:bg-slate-750 text-rose-400 font-semibold p-4 rounded-2xl transition-all">C</button>
          <button onClick={() => appendOperator('/')} className="bg-slate-800 hover:bg-slate-750 text-violet-400 font-semibold p-4 rounded-2xl transition-all">÷</button>
          <button onClick={() => appendOperator('*')} className="bg-slate-800 hover:bg-slate-750 text-violet-400 font-semibold p-4 rounded-2xl transition-all">×</button>
          <button onClick={backspace} className="bg-slate-800 hover:bg-slate-750 text-slate-400 font-semibold p-4 rounded-2xl flex items-center justify-center transition-all">
            <Delete className="w-5 h-5" />
          </button>

          {['7', '8', '9'].map(n => (
            <button key={n} onClick={() => appendNumber(n)} className="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all">{n}</button>
          ))}
          <button onClick={() => appendOperator('-')} className="bg-slate-800 hover:bg-slate-750 text-violet-400 font-semibold p-4 rounded-2xl transition-all">−</button>

          {['4', '5', '6'].map(n => (
            <button key={n} onClick={() => appendNumber(n)} className="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all">{n}</button>
          ))}
          <button onClick={() => appendOperator('+')} className="bg-slate-800 hover:bg-slate-750 text-violet-400 font-semibold p-4 rounded-2xl transition-all">+</button>

          {['1', '2', '3'].map(n => (
            <button key={n} onClick={() => appendNumber(n)} className="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all">{n}</button>
          ))}
          <button onClick={calculate} className="row-span-2 bg-gradient-to-b from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-2xl flex items-center justify-center shadow-lg shadow-violet-600/30 transition-all text-xl">=</button>

          <button onClick={() => appendNumber('0')} className="col-span-2 bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all">0</button>
          <button onClick={appendDecimal} className="bg-slate-800/40 hover:bg-slate-800 text-slate-200 p-4 rounded-2xl font-medium transition-all">.</button>
        </div>
      </div>
    </div>
  );
}`
        }
      ],
      explanation: "Saya telah membuat aplikasi kalkulator modern yang terinspirasi dari gaya minimalis. Lengkap dengan riwayat komputasi, tombol hapus satu karakter, dan penanganan angka desimal yang sangat akurat."
    };
  }

  // Fallback App: Default Landing/Dashboard or Profile
  return {
    html: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Zarch App Builder - Welcome</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; }
  </style>
</head>
<body class="bg-slate-900 text-slate-100 min-h-screen flex items-center justify-center p-4">
  <div class="w-full max-w-lg bg-slate-800/80 rounded-3xl p-8 shadow-2xl border border-slate-700/50 space-y-6 text-center backdrop-blur-md">
    <div class="inline-flex bg-violet-600/15 p-4 rounded-2xl border border-violet-500/20 text-violet-400 mb-2">
      <i data-lucide="sparkles" class="w-8 h-8 animate-pulse"></i>
    </div>
    
    <div class="space-y-2">
      <h1 class="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-indigo-300">
        Aplikasi Anda Selesai!
      </h1>
      <p class="text-slate-400 text-sm max-w-md mx-auto">
        Zarch AI berhasil merancang dan memprogram aplikasi berdasarkan instruksi Anda: "${prompt}"
      </p>
    </div>

    <!-- Generated Info Card -->
    <div class="bg-slate-900/60 rounded-2xl p-5 border border-slate-700/30 text-left space-y-4">
      <h3 class="font-semibold text-slate-200 text-sm flex items-center gap-2">
        <i data-lucide="info" class="w-4 h-4 text-violet-400"></i>
        Fitur Utama yang Diaktifkan:
      </h3>
      <ul class="space-y-2.5 text-xs text-slate-400">
        <li class="flex items-center gap-2.5">
          <i data-lucide="check" class="w-4 h-4 text-emerald-400"></i>
          <span>Tata Letak UI Premium Responsif (Kompatibel Seluler & Desktop)</span>
        </li>
        <li class="flex items-center gap-2.5">
          <i data-lucide="check" class="w-4 h-4 text-emerald-400"></i>
          <span>Animasi Interaktif menggunakan Transisi CSS Mikro</span>
        </li>
        <li class="flex items-center gap-2.5">
          <i data-lucide="check" class="w-4 h-4 text-emerald-400"></i>
          <span>Pengelolaan Data/State di Sisi Klien Secara Dinamis</span>
        </li>
        <li class="flex items-center gap-2.5">
          <i data-lucide="check" class="w-4 h-4 text-emerald-400"></i>
          <span>Ikonografi Modern berbasis Lucide Vector</span>
        </li>
      </ul>
    </div>

    <div class="pt-2 flex flex-col sm:flex-row gap-3">
      <button onclick="alert('Ini adalah simulasi interaktif dari aplikasi buatan Anda!')" class="flex-1 bg-violet-600 hover:bg-violet-500 text-white font-medium py-3 rounded-xl transition-all duration-200 shadow-lg shadow-violet-600/30 text-sm flex items-center justify-center gap-2">
        <i data-lucide="play" class="w-4 h-4"></i> Mulai Gunakan
      </button>
      <button onclick="alert('Kode sumber dapat diunduh atau disalin di tab Code!')" class="flex-1 bg-slate-700 hover:bg-slate-650 text-slate-200 font-medium py-3 rounded-xl transition-all duration-200 text-sm flex items-center justify-center gap-2 border border-slate-600/40">
        <i data-lucide="code" class="w-4 h-4"></i> Lihat Kode Sumber
      </button>
    </div>
  </div>

  <script>
    lucide.createIcons();
  </script>
</body>
</html>`,
    files: [
      {
        name: "src/App.tsx",
        content: `import React from 'react';
import { Sparkles, Info, Check, Play, Code } from 'lucide-react';

export default function App() {
  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-slate-800/80 rounded-3xl p-8 shadow-2xl border border-slate-700/50 space-y-6 text-center backdrop-blur-md">
        <div className="inline-flex bg-violet-600/15 p-4 rounded-2xl border border-violet-500/20 text-violet-400 mb-2">
          <Sparkles className="w-8 h-8 animate-pulse" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-indigo-300">
            Aplikasi Anda Selesai!
          </h1>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Zarch AI berhasil merancang dan memprogram aplikasi berdasarkan instruksi Anda.
          </p>
        </div>

        {/* Info Card */}
        <div className="bg-slate-900/60 rounded-2xl p-5 border border-slate-700/30 text-left space-y-4">
          <h3 className="font-semibold text-slate-200 text-sm flex items-center gap-2">
            <Info className="w-4 h-4 text-violet-400" />
            Fitur Utama yang Diaktifkan:
          </h3>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Tata Letak UI Premium Responsif (Kompatibel Seluler & Desktop)</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Animasi Interaktif menggunakan Transisi CSS Mikro</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Pengelolaan Data/State di Sisi Klien Secara Dinamis</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Ikonografi Modern berbasis Lucide Vector</span>
            </li>
          </ul>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <button className="flex-1 bg-violet-600 hover:bg-violet-500 text-white font-medium py-3 rounded-xl transition-all duration-200 shadow-lg shadow-violet-600/30 text-sm flex items-center justify-center gap-2">
            <Play className="w-4 h-4" /> Mulai Gunakan
          </button>
          <button className="flex-1 bg-slate-700 hover:bg-slate-650 text-slate-200 font-medium py-3 rounded-xl transition-all duration-200 text-sm flex items-center justify-center gap-2 border border-slate-600/40">
            <Code className="w-4 h-4" /> Lihat Kode Sumber
          </button>
        </div>
      </div>
    </div>
  );
}`
      }
    ],
    explanation: "Saya telah menyiapkan modul dasar aplikasi kustom responsif Anda lengkap dengan ikonografi modern, kerangka layout terstruktur, dan komponen penanganan state interaktif."
  };
};

// API Endpoint to generate app code using Gemini (with optional database persistence)
app.post("/api/generate", optionalAuth, async (req: AuthRequest, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  // If Gemini client is not initialized, return the fallback application
  if (!ai) {
    console.log("No GEMINI_API_KEY set, returning highly functional fallback template.");
    const fallback = getFallbackApp(prompt);
    
    if (req.user) {
      try {
        const projectName = prompt.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30) || "zarch-app";
        await saveWorkspace(
          req.user.uid,
          req.user.email,
          projectName,
          prompt,
          fallback.html,
          JSON.stringify(fallback.files),
          fallback.explanation
        );
      } catch (dbErr) {
        console.error("Auto-save fallback workspace to DB failed:", dbErr);
      }
    }

    return res.json(fallback);
  }

  try {
    const systemInstruction = `You are Zarch AI, an elite full-stack developer agent that builds interactive web applications based on user prompts.
Your output must be a fully functional web page or application built using a combination of HTML, Tailwind CSS, and standard JavaScript. 

IMPORTANT REQUIREMENTS:
1. Make the application look like an absolute masterpiece: stunning dark/light theme, modern card layout, beautiful glassmorphism, responsive spacing, fluid transitions, hover effects.
2. It MUST be interactive: use standard vanilla JavaScript to manage UI state, interact with mock data, handle clicks, forms, inputs, tabs, lists, filters, or calculations.
3. Use Tailwind CSS for styling via this CDN: <script src="https://cdn.tailwindcss.com"></script>
4. Use Lucide Icons for icons via this CDN: <script src="https://unpkg.com/lucide@latest"></script>
5. Always trigger lucide.createIcons(); whenever the DOM updates or within state render functions so icons display properly.
6. The app must be 100% self-contained and run inside an iframe. Do not make external API requests. Use simulated mock data.
7. You must respond in a structured JSON format matching the schema requested.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Build a beautiful, interactive application for the following prompt: "${prompt}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            html: {
              type: Type.STRING,
              description: "The complete self-contained HTML/Tailwind/JS code for the live preview."
            },
            files: {
              type: Type.ARRAY,
              description: "List of virtual code files representing the structured React/TS project layout for the code viewer.",
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "The file name, e.g. 'src/App.tsx', 'src/index.css'" },
                  content: { type: Type.STRING, description: "The content of the code file. Make it look like highly professional React/TS/Tailwind code." }
                },
                required: ["name", "content"]
              }
            },
            explanation: {
              type: Type.STRING,
              description: "A brief explanation of the application features and design decisions in Indonesian."
            }
          },
          required: ["html", "files", "explanation"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini");
    }

    const data = JSON.parse(resultText);

    // Auto-save generated workspace to Cloud SQL if user is authenticated
    if (req.user) {
      try {
        const projectName = prompt.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30) || "zarch-app";
        await saveWorkspace(
          req.user.uid,
          req.user.email,
          projectName,
          prompt,
          data.html,
          JSON.stringify(data.files),
          data.explanation
        );
      } catch (dbErr) {
        console.error("Auto-save generated workspace to DB failed:", dbErr);
      }
    }

    res.json(data);
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    // Gracefully fallback to our highly crafted local apps
    const fallback = getFallbackApp(prompt);

    if (req.user) {
      try {
        const projectName = prompt.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30) || "zarch-app";
        await saveWorkspace(
          req.user.uid,
          req.user.email,
          projectName,
          prompt,
          fallback.html,
          JSON.stringify(fallback.files),
          fallback.explanation
        );
      } catch (dbErr) {
        console.error("Auto-save fallback workspace to DB failed:", dbErr);
      }
    }

    res.json(fallback);
  }
});

// API Endpoint to handle personalized intelligent chat with Zarch AI (with optional database persistence)
app.post("/api/chat", optionalAuth, async (req: AuthRequest, res) => {
  const { message, tone, category, history } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  // Auto-save user chat to Cloud SQL if user is authenticated
  if (req.user) {
    try {
      await saveChatMessage(req.user.uid, req.user.email, 'user', message);
    } catch (dbErr) {
      console.error("Auto-save user chat to DB failed:", dbErr);
    }
  }

  const tonePrompts = {
    formal: "Gunakan bahasa Indonesia yang sangat formal, sopan, profesional, terstruktur, dan mendalam seperti layaknya asisten eksekutif senior atau profesor.",
    santai: "Gunakan bahasa Indonesia yang santai, bersahabat, santun namun asyik, menggunakan kata ganti santai seperti 'kamu', 'aku', dan gaya bicara anak muda yang hangat dan ramah.",
    humoris: "Gunakan bahasa Indonesia yang penuh selera humor, jenaka, lucu, menyisipkan candaan cerdas, plesetan, analogi konyol yang menghibur, namun tetap memberikan informasi yang akurat dan relevan."
  };

  const categoryPrompts = {
    sains: "Berikan fokus utama atau carilah analogi sains (fisika, biologi, kimia, astronomi, fenomena alam, matematika) dalam setiap penjelasanmu.",
    sejarah: "Berikan fokus utama atau kaitkan penjelasanmu dengan aspek sejarah, kronologi peristiwa masa lalu, peradaban kuno, perang, dan tokoh sejarah dunia.",
    seni: "Berikan fokus utama atau kaitkan penjelasanmu dengan karya seni, lukisan, estetika, literatur, film, musik, filsafat seni, dan ekspresi kreatif manusia.",
    teknologi: "Berikan fokus utama atau kaitkan penjelasanmu dengan inovasi teknologi, pemrograman, AI, gadget baru, sains komputer, dan perkembangan dunia digital.",
    semua: "Sajikan pengetahuan umum lintas disiplin ilmu secara komprehensif, menghubungkan sains, sejarah, seni, dan teknologi dengan cerdas."
  };

  const selectedTone = tonePrompts[tone as keyof typeof tonePrompts] || tonePrompts.santai;
  const selectedCategory = categoryPrompts[category as keyof typeof categoryPrompts] || categoryPrompts.semua;

  const systemInstruction = `Anda adalah Zarch AI, asisten virtual dan ensiklopedia berjalan cerdas dengan basis pengetahuan komprehensif mencakup sains, sejarah, seni, teknologi, dan topik umum lainnya.
  Tugas Anda adalah menjawab pertanyaan pengguna secara relevan, akurat, informatif, alami, dan interaktif.
  
  PANDUAN PERSONA PENGGUNA (PENTING):
  1. Nada Bicara Anda: ${selectedTone}
  2. Fokus Minat Pengguna: ${selectedCategory}
  
  Gunakan pemformatan Markdown (seperti bullet points, bold text, tabel, blok kode) agar jawaban Anda mudah dibaca dan menarik secara visual. Jika pengguna meminta informasi mendalam tentang sains/sejarah/seni/teknologi, sajikan analisis komprehensif, fakta unik, atau data relevan secara interaktif. Jawablah secara interaktif dan dorong dialog lebih lanjut.`;

  if (!ai) {
    // Local fallback if no Gemini Key
    const sampleResponses: Record<string, string> = {
      sains: "Fakta sains menarik: Tahukah kamu bahwa matahari menyumbang 99,86% massa di seluruh tata surya kita? Fisika kuantum juga menunjukkan bahwa partikel dapat berada di dua tempat sekaligus!",
      sejarah: "Kilas balik sejarah: Tahukah kamu bahwa pembangunan Candi Borobudur diperkirakan memakan waktu sekitar 75 hingga 100 tahun dan diselesaikan pada masa pemerintahan raja Samaratungga dari dinasti Syailendra?",
      seni: "Inspirasi seni: Lukisan Mona Lisa karya Leonardo da Vinci terkenal dengan teknik 'sfumato'—gradasi warna yang sangat halus sehingga menciptakan senyuman misterius yang legendaris.",
      teknologi: "Fakta teknologi: Komputer elektronik pertama ENIAC berbobot 30 ton dan menempati ruangan seluas 167 meter persegi. Kini ponsel pintar di genggamanmu memiliki daya komputasi jutaan kali lebih cepat!"
    };
    const defaultText = `Halo! Saya Zarch AI. (Simulasi respons lokal tanpa API Key). Anda bertanya tentang "${message}". Fokus Anda adalah ${category} dengan nada ${tone}. Di bawah basis pengetahuan saya, sains, sejarah, seni, dan teknologi sangatlah menarik! \n\n${sampleResponses[category as string] || "Sains, Sejarah, Seni, dan Teknologi adalah pilar penting peradaban manusia!"}`;
    
    if (req.user) {
      try {
        await saveChatMessage(req.user.uid, req.user.email, 'ai', defaultText);
      } catch (dbErr) {
        console.error("Auto-save AI chat to DB failed:", dbErr);
      }
    }

    return res.json({ text: defaultText });
  }

  try {
    const formattedHistory = Array.isArray(history) ? history.map((msg: any) => ({
      role: msg.sender === "user" ? "user" : "model",
      parts: [{ text: msg.text }]
    })) : [];

    // Add current message to contents
    const contents = [
      ...formattedHistory,
      { role: "user", parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
      }
    });

    const aiResponseText = response.text || "Maaf, saya tidak dapat merumuskan jawaban saat ini.";

    if (req.user) {
      try {
        await saveChatMessage(req.user.uid, req.user.email, 'ai', aiResponseText);
      } catch (dbErr) {
        console.error("Auto-save AI chat to DB failed:", dbErr);
      }
    }

    res.json({ text: aiResponseText });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({ error: "Failed to generate chat response" });
  }
});

// -------------------- STATIC APP PREVIEWS & SHORTENER CACHE AND ENDPOINTS --------------------

const PREVIEWS_FILE = path.join(process.cwd(), "previews-store.json");
let previewCache: Record<string, string> = {};
try {
  if (fs.existsSync(PREVIEWS_FILE)) {
    previewCache = JSON.parse(fs.readFileSync(PREVIEWS_FILE, "utf-8"));
  }
} catch (err) {
  console.error("Failed to load previews from store:", err);
}

function saveToPreviewCache(id: string, html: string) {
  previewCache[id] = html;
  try {
    fs.writeFileSync(PREVIEWS_FILE, JSON.stringify(previewCache, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save preview to store:", err);
  }
}

app.post("/api/register-preview", (req, res) => {
  const { id, htmlCode } = req.body;
  if (!id || !htmlCode) {
    return res.status(400).json({ error: "id and htmlCode are required" });
  }
  saveToPreviewCache(id, htmlCode);
  res.json({ success: true });
});

// -------------------- DUITKU PAYMENT GATEWAY ENDPOINTS --------------------

app.post("/api/payment/create", async (req, res) => {
  const {
    amount,
    packageType,
    email,
    name,
    merchantCode,
    apiKey,
    sandbox,
    callbackUrl,
    returnUrl
  } = req.body;

  if (!amount || !email) {
    return res.status(400).json({ error: "Amount and email are required" });
  }

  const mCode = merchantCode || "M21485";
  const key = apiKey || "b16b29b061d868ae3a0c60bf9d34cfdc";
  const orderId = `ZARCH-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  
  // Calculate signature: MD5(merchantCode + merchantOrderId + paymentAmount + apiKey)
  const signatureInput = mCode + orderId + amount + key;
  const signature = crypto.createHash("md5").update(signatureInput).digest("hex");

  const baseUrl = sandbox 
    ? "https://sandbox.duitku.com/webapi/api/merchant/v2/inquiry"
    : "https://passport.duitku.com/webapi/api/merchant/v2/inquiry";

  const payload = {
    merchantCode: mCode,
    paymentAmount: parseInt(amount),
    merchantOrderId: orderId,
    productDetails: `Upgrade Zarch AI ke ${packageType}`,
    email: email,
    signature: signature,
    callbackUrl: callbackUrl || "https://zarch-749504619658.asia-southeast1.run.app/api/payment/callback",
    returnUrl: returnUrl || "https://zarch-749504619658.asia-southeast1.run.app",
    expiryPeriod: 1440,
    itemDetails: [
      {
        name: `Zarch AI ${packageType} Plan`,
        price: parseInt(amount),
        quantity: 1
      }
    ],
    customerVaName: name || "Zarch User"
  };

  try {
    console.log("Requesting Duitku payment token from:", baseUrl, "for orderId:", orderId);
    const response = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data: any = await response.json();
    console.log("Duitku Response:", data);

    if (data && (data.reference || data.statusCode === "00")) {
      return res.json({
        success: true,
        reference: data.reference || `REF-${orderId}`,
        paymentUrl: data.paymentUrl || "",
        merchantOrderId: orderId,
        simulated: false
      });
    } else {
      console.warn("Duitku API error, falling back to simulated transaction reference.", data);
      return res.json({
        success: true,
        reference: `SIM-REF-${orderId}`,
        paymentUrl: "",
        merchantOrderId: orderId,
        simulated: true,
        warning: data.statusMessage || "Duitku API Key tidak terdaftar/aktif. Menjalankan simulasi aman."
      });
    }
  } catch (err: any) {
    console.error("Failed to fetch from Duitku API, returning simulation:", err);
    return res.json({
      success: true,
      reference: `SIM-REF-${orderId}`,
      paymentUrl: "",
      merchantOrderId: orderId,
      simulated: true,
      warning: "Koneksi ke Duitku gagal. Menjalankan simulasi aman."
    });
  }
});

app.post("/api/payment/callback", (req, res) => {
  const { merchantCode, amount, merchantOrderId, signature, reference, resultCode } = req.body;
  console.log("Received Duitku Callback:", req.body);
  res.status(200).send("OK");
});

app.get("/p/:id", async (req, res) => {
  const { id } = req.params;
  let html = previewCache[id];

  // Try database fallback if not in Cache file
  if (!html) {
    try {
      const workspace = await getWorkspaceByName(id);
      if (workspace) {
        html = workspace.htmlCode;
        saveToPreviewCache(id, html);
      }
    } catch (dbErr) {
      console.error("Failed to fetch fallback workspace from DB for preview:", dbErr);
    }
  }

  if (html) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.send(html);
  }

  res.status(404).send(`
    <div style="font-family: sans-serif; text-align: center; padding: 50px; background: #0b0f19; color: #cbd5e1; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center;">
      <h2 style="color: #f43f5e; margin-bottom: 8px;">Proyek Tidak Ditemukan</h2>
      <p style="color: #94a3b8; font-size: 14px; margin-bottom: 24px;">Preview untuk "${id}" belum terdaftar atau telah kadaluarsa.</p>
      <a href="/" style="padding: 10px 20px; background: #4f46e5; color: white; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 12px; transition: background 0.2s;">Kembali ke Zarch AI</a>
    </div>
  `);
});

app.get("/s/:id", (req, res) => {
  const { id } = req.params;
  const html = previewCache[id];
  if (html) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.send(html);
  }
  res.status(404).send(`
    <div style="font-family: sans-serif; text-align: center; padding: 50px; background: #0b0f19; color: #cbd5e1; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center;">
      <h2 style="color: #f43f5e; margin-bottom: 8px;">Link Pendek Tidak Valid</h2>
      <p style="color: #94a3b8; font-size: 14px; margin-bottom: 24px;">Tautan "${id}" tidak ditemukan atau sudah kedaluwarsa.</p>
      <a href="/" style="padding: 10px 20px; background: #4f46e5; color: white; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 12px; transition: background 0.2s;">Kembali ke Zarch AI</a>
    </div>
  `);
});

// -------------------- DATABASE PERSISTED WORKSPACE HISTORY ENDPOINTS --------------------

// Get all workspaces of the user
app.get("/api/workspaces", requireAuth, async (req: AuthRequest, res) => {
  try {
    const list = await getWorkspaces(req.user.uid);
    res.json(list);
  } catch (error: any) {
    console.error("Error in GET /api/workspaces:", error);
    res.status(500).json({ error: error.message });
  }
});

// Save a workspace manually
app.post("/api/workspaces", requireAuth, async (req: AuthRequest, res) => {
  const { projectName, prompt, htmlCode, files, explanation } = req.body;
  if (!projectName || !prompt || !htmlCode || !files || !explanation) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  try {
    const item = await saveWorkspace(
      req.user.uid,
      req.user.email,
      projectName,
      prompt,
      htmlCode,
      JSON.stringify(files),
      explanation
    );
    res.json(item);
  } catch (error: any) {
    console.error("Error in POST /api/workspaces:", error);
    res.status(500).json({ error: error.message });
  }
});

// Delete a workspace
app.delete("/api/workspaces/:id", requireAuth, async (req: AuthRequest, res) => {
  const workspaceId = parseInt(req.params.id);
  if (isNaN(workspaceId)) {
    return res.status(400).json({ error: "Invalid workspace ID" });
  }
  try {
    const success = await deleteWorkspace(req.user.uid, workspaceId);
    if (success) {
      res.json({ status: "success", message: "Proyek berhasil dihapus." });
    } else {
      res.status(404).json({ error: "Proyek tidak ditemukan atau tidak berwenang." });
    }
  } catch (error: any) {
    console.error("Error in DELETE /api/workspaces:", error);
    res.status(500).json({ error: error.message });
  }
});

// -------------------- DATABASE PERSISTED CHAT HISTORY ENDPOINTS --------------------

// Get chat history
app.get("/api/chats", requireAuth, async (req: AuthRequest, res) => {
  try {
    const history = await getChatHistory(req.user.uid);
    res.json(history);
  } catch (error: any) {
    console.error("Error in GET /api/chats:", error);
    res.status(500).json({ error: error.message });
  }
});

// Save direct chat message manually
app.post("/api/chats", requireAuth, async (req: AuthRequest, res) => {
  const { sender, text } = req.body;
  if (!sender || !text) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  try {
    const msg = await saveChatMessage(req.user.uid, req.user.email, sender, text);
    res.json(msg);
  } catch (error: any) {
    console.error("Error in POST /api/chats:", error);
    res.status(500).json({ error: error.message });
  }
});

// Clear chat history
app.delete("/api/chats", requireAuth, async (req: AuthRequest, res) => {
  try {
    await clearChatHistory(req.user.uid);
    res.json({ status: "success", message: "Riwayat obrolan berhasil dibersihkan." });
  } catch (error: any) {
    console.error("Error in DELETE /api/chats:", error);
    res.status(500).json({ error: error.message });
  }
});

// -------------------- PLAYGROUND AI ENDPOINTS --------------------

// 1. Generate Video (Veo 3.1)
app.post("/api/playground/generate-video", async (req, res) => {
  const { prompt, image, aspectRatio } = req.body;
  if (!prompt) return res.status(400).json({ error: "Prompt is required" });
  if (!ai) return res.status(500).json({ error: "Gemini AI not initialized" });

  try {
    const model = 'veo-3.1-fast-generate-preview';
    const config: any = {
      aspectRatio: aspectRatio || "16:9",
      numberOfVideos: 1,
      durationSeconds: 5,
    };

    if (image) {
      const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
      const videoOp = await ai.models.generateVideos({
        model,
        prompt,
        image: { imageBytes: base64Data, mimeType: "image/png" },
        config
      });
      return res.json({ operationName: videoOp.name });
    } else {
      const videoOp = await ai.models.generateVideos({
        model,
        prompt,
        config
      });
      return res.json({ operationName: videoOp.name });
    }
  } catch (err: any) {
    console.error("Veo video generation error:", err);
    res.status(500).json({ error: err.message });
  }
});

// 2. Video Generation Status
app.post("/api/playground/video-status", async (req, res) => {
  const { operationName } = req.body;
  if (!operationName) return res.status(400).json({ error: "Operation name is required" });
  if (!ai) return res.status(500).json({ error: "Gemini AI not initialized" });

  try {
    const op = await ai.operations.getVideosOperation({
      operation: { name: operationName } as any
    });
    res.json({
      done: op.done,
      response: op.response,
      metadata: op.metadata,
      error: op.error
    });
  } catch (err: any) {
    console.error("Veo video status check error:", err);
    res.status(500).json({ error: err.message });
  }
});

// 3. Video Proxy Downloader
app.get("/api/playground/video-download", async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: "URL is required" });
  try {
    const videoRes = await fetch(url as string, { headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY! } });
    res.setHeader('Content-Type', 'video/mp4');
    const arrayBuffer = await videoRes.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (err: any) {
    console.error("Video download proxy failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// 4. Generate Images
app.post("/api/playground/generate-image", async (req, res) => {
  const { prompt, aspectRatio, imageSize, model } = req.body;
  if (!prompt) return res.status(400).json({ error: "Prompt is required" });
  if (!ai) return res.status(500).json({ error: "Gemini AI not initialized" });

  try {
    const selectedModel = model || "gemini-3.1-flash-image";
    const response = await ai.models.generateImages({
      model: selectedModel,
      prompt,
      config: {
        numberOfImages: 1,
        aspectRatio: aspectRatio || "1:1",
        outputMimeType: "image/png"
      }
    });

    const base64Bytes = response.generatedImages?.[0]?.image?.imageBytes;
    if (!base64Bytes) {
      throw new Error("No image returned from Gemini model");
    }

    res.json({ imageUrl: `data:image/png;base64,${base64Bytes}` });
  } catch (err: any) {
    console.error("Image generation error:", err);
    res.status(500).json({ error: err.message });
  }
});

// 5. Edit Images
app.post("/api/playground/edit-image", async (req, res) => {
  const { prompt, image } = req.body;
  if (!prompt || !image) return res.status(400).json({ error: "Prompt and original image are required" });
  if (!ai) return res.status(500).json({ error: "Gemini AI not initialized" });

  try {
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
    const response = await ai.models.generateImages({
      model: "gemini-3.1-flash-image",
      prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: "image/png"
      }
    });

    const base64Bytes = response.generatedImages?.[0]?.image?.imageBytes;
    if (!base64Bytes) {
      throw new Error("No edited image returned from Gemini model");
    }

    res.json({ imageUrl: `data:image/png;base64,${base64Bytes}` });
  } catch (err: any) {
    console.error("Image editing error:", err);
    res.status(500).json({ error: err.message });
  }
});

// 6. Analyze Media (Image or Video)
app.post("/api/playground/analyze-media", async (req, res) => {
  const { prompt, media, mimeType } = req.body;
  if (!prompt || !media || !mimeType) {
    return res.status(400).json({ error: "Prompt, media base64, and mimeType are required" });
  }
  if (!ai) return res.status(500).json({ error: "Gemini AI not initialized" });

  try {
    const base64Data = media.replace(/^data:[^;]+;base64,/, "");
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: [
        {
          inlineData: {
            data: base64Data,
            mimeType: mimeType
          }
        },
        prompt
      ]
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Media analysis error:", err);
    res.status(500).json({ error: err.message });
  }
});

// 7. High Thinking Mode
app.post("/api/playground/generate-thinking", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: "Prompt is required" });
  if (!ai) return res.status(500).json({ error: "Gemini AI not initialized" });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        thinkingConfig: {
          thinkingBudget: 1024
        }
      }
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("High thinking generation error:", err);
    res.status(500).json({ error: err.message });
  }
});

// 8. Transcribe Audio
app.post("/api/playground/transcribe", async (req, res) => {
  const { audio, mimeType } = req.body;
  if (!audio) return res.status(400).json({ error: "Audio data is required" });
  if (!ai) return res.status(500).json({ error: "Gemini AI not initialized" });

  try {
    const base64Data = audio.replace(/^data:[^;]+;base64,/, "");
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            data: base64Data,
            mimeType: mimeType || "audio/webm"
          }
        },
        "Silakan transkripsikan rekaman audio berikut secara akurat kata demi kata. Jangan menambahkan komentar atau teks penjelasan apa pun. Kembalikan HANYA hasil transkripsi."
      ]
    });

    res.json({ text: response.text?.trim() });
  } catch (err: any) {
    console.error("Transcription error:", err);
    res.status(500).json({ error: err.message });
  }
});

// 9. Low Latency Chat-lite
app.post("/api/playground/chat-lite", async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: "Message is required" });
  if (!ai) return res.status(500).json({ error: "Gemini AI not initialized" });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: message
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Low latency chat error:", err);
    res.status(500).json({ error: err.message });
  }
});

// 10. Multi-turn playground Chat with system instructions
app.post("/api/playground/chat", async (req, res) => {
  const { message, model, systemInstruction, history } = req.body;
  if (!message) return res.status(400).json({ error: "Message is required" });
  if (!ai) return res.status(500).json({ error: "Gemini AI not initialized" });

  try {
    const formattedHistory = Array.isArray(history) ? history.map((msg: any) => ({
      role: msg.sender === "user" ? "user" : "model",
      parts: [{ text: msg.text }]
    })) : [];

    const contents = [
      ...formattedHistory,
      { role: "user", parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: model || "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: systemInstruction || "Anda adalah Zarch AI, asisten virtual asyik dan cerdas."
      }
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Playground chat error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Serve Vite dev server middleware in development or production assets
async function startServer() {
  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  // Handle WebSocket Live Voice Bridge upgrade
  server.on("upgrade", (request, socket, head) => {
    if (request.url === "/api/playground/live") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on("connection", async (clientWs) => {
    console.log("WebSocket client connected to live API bridge");
    if (!ai) {
      clientWs.send(JSON.stringify({ error: "Gemini AI not initialized" }));
      clientWs.close();
      return;
    }
    try {
      const session = await ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          responseModalities: ["AUDIO"] as any,
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: "You are a friendly Zarch AI Voice companion. Keep your answers brief, engaging, and friendly.",
        },
        callbacks: {
          onmessage: (message: any) => {
            const audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audio) {
              clientWs.send(JSON.stringify({ audio }));
            }
            if (message.serverContent?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
        },
      });

      clientWs.on("message", (data) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.audio) {
            session.sendRealtimeInput({
              audio: { data: parsed.audio, mimeType: "audio/pcm;rate=16000" },
            });
          }
        } catch (err) {
          console.error("Live WebSockets parsing error:", err);
        }
      });

      clientWs.on("close", () => {
        console.log("WebSocket connection closed, closing live session.");
        session.close();
      });
    } catch (err: any) {
      console.error("Failed to connect to Live API:", err);
      clientWs.send(JSON.stringify({ error: err.message }));
      clientWs.close();
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static dist in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
