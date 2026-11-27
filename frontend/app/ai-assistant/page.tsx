
"use client";

import { useState } from "react";
import {
  Bot,
  Send,
  Sparkles,
  User,
  Package,
  ShoppingCart,
  Factory,
  Wallet,
  ShieldCheck,
  Trash2,
  Lightbulb,
  ArrowUpRight,
} from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const suggestions = [
  {
    icon: Package,
    title: "Inventory Insights",
    question: "Which inventory items need immediate attention?",
  },
  {
    icon: ShoppingCart,
    title: "Order Analysis",
    question: "Give me an overview of pending sales orders.",
  },
  {
    icon: Factory,
    title: "Production Status",
    question: "How is the production department performing?",
  },
  {
    icon: Wallet,
    title: "Financial Summary",
    question: "Summarize the current financial position.",
  },
  {
    icon: ShieldCheck,
    title: "Audit Review",
    question: "What should I check in the audit records?",
  },
];

function getAIResponse(question: string) {
  const q = question.toLowerCase();

  if (q.includes("inventory") || q.includes("stock")) {
    return "Inventory Insight:\n\n• Monitor raw materials with low stock levels.\n• Verify stock quantities against purchase records.\n• Review items approaching their expiry dates.\n• Coordinate with the purchase department before production shortages occur.\n\nRecommendation: Prioritize low-stock materials and maintain a regular stock reconciliation process.";
  }

  if (q.includes("order") || q.includes("sales")) {
    return "Order Analysis:\n\n• Review all pending sales orders.\n• Identify orders awaiting approval.\n• Check delivery dates for possible delays.\n• Match completed orders with invoice records.\n\nRecommendation: Prioritize overdue orders and ensure every order has a clear processing status.";
  }

  if (q.includes("production") || q.includes("manufacturing")) {
    return "Production Insight:\n\n• Review active production batches.\n• Compare planned output with actual output.\n• Monitor raw material availability.\n• Record rejected or defective products.\n\nRecommendation: Track production progress daily and investigate any differences between planned and actual output.";
  }

  if (q.includes("finance") || q.includes("payment") || q.includes("money")) {
    return "Financial Summary:\n\n• Review outstanding customer payments.\n• Reconcile supplier payments with purchase records.\n• Monitor operating expenses.\n• Verify that invoices and payment entries match.\n\nRecommendation: Review overdue receivables and reconcile transactions regularly.";
  }

  if (q.includes("audit") || q.includes("risk") || q.includes("compliance")) {
    return "Audit Review:\n\n• Verify order-to-invoice consistency.\n• Check purchase records against received stock.\n• Review unusual financial transactions.\n• Investigate missing approvals and incomplete records.\n\nRecommendation: Maintain supporting documents for every important transaction.";
  }

  return "I can help you understand your manufacturing operations.\n\nYou can ask me about:\n\n• Inventory and stock levels\n• Sales orders and invoices\n• Production performance\n• Finance and payments\n• Audit checks and operational risks\n\nTry selecting one of the suggested questions to explore a module.";
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm your Order Audit AI Assistant.\n\nI can help you understand different parts of your manufacturing business, identify operational issues and suggest useful actions.\n\nWhat would you like to explore today?",
    },
  ]);

  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  function sendMessage(value = question) {
    const trimmed = value.trim();

    if (!trimmed || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: trimmed },
    ]);

    setQuestion("");
    setLoading(true);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: getAIResponse(trimmed),
        },
      ]);
      setLoading(false);
    }, 700);
  }

  function clearChat() {
    setMessages([
      {
        role: "assistant",
        content:
          "Chat cleared! I'm ready to help you with your manufacturing operations. What would you like to know?",
      },
    ]);
  }

  return (
    <div className="min-h-screen bg-[#080e1b] p-4 text-white md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-violet-400">
              <Sparkles size={16} />
              INTELLIGENCE CENTER
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              AI Assistant
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Your intelligent companion for manufacturing operations.
            </p>
          </div>

          <button
            onClick={clearChat}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-slate-300 transition hover:border-red-500 hover:text-red-400"
          >
            <Trash2 size={16} />
            Clear Chat
          </button>
        </div>

        {/* Status */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/15 to-slate-900 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-violet-300">AI Assistant</p>
                <h2 className="mt-2 text-xl font-semibold">Ready to Help</h2>
              </div>
              <div className="rounded-xl bg-violet-500/20 p-3">
                <Bot size={25} className="text-violet-300" />
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-400">
              Demo response engine active
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#101a2c] p-5">
            <p className="text-sm text-slate-400">Supported Modules</p>
            <h2 className="mt-2 text-3xl font-bold">05</h2>
            <p className="mt-3 text-xs text-slate-500">
              Inventory, Sales, Production, Finance and Audit
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#101a2c] p-5">
            <p className="text-sm text-slate-400">Conversation Status</p>
            <h2 className="mt-2 text-3xl font-bold">
              {messages.filter((m) => m.role === "user").length}
            </h2>
            <p className="mt-3 text-xs text-slate-500">
              Questions asked in this session
            </p>
          </div>
        </div>

        {/* Main Chat */}
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">

          <div className="flex min-h-[650px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#101a2c]">

            {/* Chat Header */}
            <div className="flex items-center gap-3 border-b border-slate-800 p-5">
              <div className="rounded-xl bg-violet-500/15 p-3">
                <Bot size={24} className="text-violet-400" />
              </div>
              <div>
                <h2 className="font-semibold">Order Audit Intelligence</h2>
                <p className="mt-1 text-xs text-emerald-400">
                  ● Demo assistant available
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${
                    message.role === "user"
                      ? "flex-row-reverse"
                      : "flex-row"
                  }`}
                >
                  <div
                    className={`h-9 w-9 shrink-0 rounded-xl flex items-center justify-center ${
                      message.role === "user"
                        ? "bg-blue-500/20 text-blue-300"
                        : "bg-violet-500/20 text-violet-300"
                    }`}
                  >
                    {message.role === "user" ? (
                      <User size={18} />
                    ) : (
                      <Bot size={19} />
                    )}
                  </div>

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 ${
                      message.role === "user"
                        ? "bg-blue-600 text-white"
                        : "border border-slate-700 bg-[#17243a] text-slate-200"
                    }`}
                  >
                    <p className="whitespace-pre-line">
                      {message.content}
                    </p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-3 text-sm text-violet-300">
                  <Bot size={20} />
                  Analyzing your question...
                </div>
              )}
            </div>

            {/* Input */}
            <div className="border-t border-slate-800 p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="flex gap-3"
              >
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask about orders, inventory, finance..."
                  className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-[#0b1424] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-500"
                />

                <button
                  type="submit"
                  disabled={!question.trim() || loading}
                  className="rounded-xl bg-violet-600 px-5 text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send size={19} />
                </button>
              </form>

              <p className="mt-3 text-center text-[11px] text-slate-500">
                Demo assistant · Responses are predefined, not generated by a live AI model.
              </p>
            </div>
          </div>

          {/* Suggested Questions */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-[#101a2c] p-5">
              <div className="mb-4 flex items-center gap-2">
                <Lightbulb size={19} className="text-amber-400" />
                <h3 className="font-semibold">Quick Insights</h3>
              </div>

              <p className="mb-4 text-xs leading-5 text-slate-400">
                Select a topic to ask the assistant a question.
              </p>

              <div className="space-y-3">
                {suggestions.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={index}
                      onClick={() => sendMessage(item.question)}
                      disabled={loading}
                      className="group flex w-full items-center gap-3 rounded-xl border border-slate-800 bg-[#0b1424] p-3 text-left transition hover:border-violet-500/60 hover:bg-violet-500/10 disabled:opacity-50"
                    >
                      <div className="rounded-lg bg-slate-800 p-2 text-violet-300 group-hover:bg-violet-500/20">
                        <Icon size={18} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-200">
                          {item.title}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          Ask AI
                        </p>
                      </div>

                      <ArrowUpRight
                        size={15}
                        className="text-slate-500 group-hover:text-violet-300"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5">
              <div className="flex items-center gap-2 text-amber-300">
                <Sparkles size={18} />
                <h3 className="text-sm font-semibold">Development Note</h3>
              </div>
              <p className="mt-3 text-xs leading-6 text-slate-400">
                This version uses sample responses. Live AI integration,
                database access and operational data analysis will be
                connected in the backend stage.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
