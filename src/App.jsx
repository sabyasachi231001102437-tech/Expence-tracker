
import React, { useState, useEffect } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, ResponsiveContainer
} from "recharts";
import "./App.css";

const categories = [
  "Food", "Travel", "Shopping", "Education",
  "Bills", "Entertainment", "Health", "Salary", "Other"
];

const COLORS = [
  "#6366f1", "#f59e0b", "#10b981", "#ec4899",
  "#8b5cf6", "#06b6d4", "#ef4444", "#84cc16", "#64748b"
];

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("transactions")) || [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState({
    title: "",
    amount: "",
    type: "Expense",
    category: "Food",
    date: new Date().toISOString().split("T")[0]
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Save transactions in LocalStorage
  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  // Add transaction
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.title.trim() || Number(form.amount) <= 0) {
      alert("Please enter a valid title and amount.");
      return;
    }

    const newTransaction = {
      id: Date.now(),
      ...form,
      amount: Number(form.amount)
    };

    setTransactions([...transactions, newTransaction]);

    setForm({
      title: "",
      amount: "",
      type: "Expense",
      category: "Food",
      date: new Date().toISOString().split("T")[0]
    });
  };

  // Delete transaction
  const deleteTransaction = (id) => {
    setTransactions(
      transactions.filter((item) => item.id !== id)
    );
  };

  // Current month transactions
  const today = new Date();
  const month = today.getMonth();
  const year = today.getFullYear();

  const monthlyTransactions = transactions.filter((item) => {
    const d = new Date(item.date + "T00:00:00");
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const income = monthlyTransactions
    .filter((item) => item.type === "Income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expense = monthlyTransactions
    .filter((item) => item.type === "Expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = income - expense;

  // Search and category filter
  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch = item.title.toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      filter === "All" || item.category === filter;

    return matchesSearch && matchesCategory;
  }).sort((a, b) => b.date.localeCompare(a.date));

  // Pie chart data
  const pieData = categories
    .map((category) => ({
      name: category,
      value: monthlyTransactions
        .filter((item) =>
          item.category === category && item.type === "Expense"
        )
        .reduce((sum, item) => sum + item.amount, 0)
    }))
    .filter((item) => item.value > 0);

  // Bar chart data
  const barData = [
    { name: "Income", amount: income },
    { name: "Expense", amount: expense }
  ];

  // Daily expense line chart data
  const dailyData = Array.from(
    { length: new Date(year, month + 1, 0).getDate() },
    (_, i) => {
      const day = i + 1;
      const total = monthlyTransactions
        .filter((item) => {
          const d = new Date(item.date + "T00:00:00");
          return d.getDate() === day && item.type === "Expense";
        })
        .reduce((sum, item) => sum + item.amount, 0);

      return { day: day.toString(), expense: total };
    }
  );

  // Export CSV
  const exportCSV = () => {
    if (transactions.length === 0) {
      alert("No transactions to export.");
      return;
    }

    const headers = ["Title", "Amount", "Type", "Category", "Date"];

    const rows = transactions.map((item) =>
      [item.title, item.amount, item.type, item.category, item.date]
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(",")
    );

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "expense-tracker.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const money = (value) =>
    "₹" + value.toLocaleString("en-IN");

  return (
    <div className="app">
      <header>
        <div>
          <h1>💰 Expense Tracker</h1>
          <p>Manage your income and expenses easily</p>
        </div>
        <button className="export-btn" onClick={exportCSV}>
          Export CSV
        </button>
      </header>

      {/* Monthly Summary */}
      <h2>Monthly Summary</h2>

      <div className="summary">
        <div className="summary-card">
          <h3>Total Income</h3>
          <h2 className="green">{money(income)}</h2>
        </div>

        <div className="summary-card">
          <h3>Total Expense</h3>
          <h2 className="red">{money(expense)}</h2>
        </div>

        <div className="summary-card">
          <h3>Balance</h3>
          <h2 className="blue">{money(balance)}</h2>
        </div>
      </div>

      {/* Add Transaction */}
      <section className="panel">
        <h2>Add Transaction</h2>

        <form onSubmit={handleSubmit} className="transaction-form">
          <input
            type="text"
            placeholder="Transaction title"
            value={form.title}
            onChange={(e) =>
              setForm({ ...form, title: e.target.value })
            }
            required
          />

          <input
            type="number"
            placeholder="Amount"
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={(e) =>
              setForm({ ...form, amount: e.target.value })
            }
            required
          />

          <select
            value={form.type}
            onChange={(e) =>
              setForm({
                ...form,
                type: e.target.value,
                category: e.target.value === "Income" ? "Salary" : "Food"
              })
            }
          >
            <option>Expense</option>
            <option>Income</option>
          </select>

          <select
            value={form.category}
            onChange={(e) =>
              setForm({ ...form, category: e.target.value })
            }
          >
            {categories.map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>

          <input
            type="date"
            value={form.date}
            onChange={(e) =>
              setForm({ ...form, date: e.target.value })
            }
            required
          />

          <button type="submit">+ Add Transaction</button>
        </form>
      </section>

      {/* Charts */}
      <h2>Financial Analytics</h2>

      <div className="charts">
        <div className="chart-card">
          <h3>Expenses by Category</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                outerRadius={90}
                label
              >
                {pieData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[categories.indexOf(entry.name)]}
                  />
                ))}
              </Pie>
              <Tooltip formatter={(value) => money(value)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          {pieData.length === 0 && <p>No expense data this month.</p>}
        </div>

        <div className="chart-card">
          <h3>Income vs Expense</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => money(value)} />
              <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                <Cell fill="#10b981" />
                <Cell fill="#ef4444" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card full-chart">
          <h3>Daily Expense Trend</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip formatter={(value) => money(value)} />
              <Line
                type="monotone"
                dataKey="expense"
                stroke="#6366f1"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transaction List */}
      <section className="panel">
        <h2>Transaction History</h2>

        <div className="filters">
          <input
            type="text"
            placeholder="Search transaction..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Type</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map((item) => (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td>{item.category}</td>
                  <td>
                    <span className={
                      item.type === "Income" ? "green" : "red"
                    }>
                      {item.type}
                    </span>
                  </td>
                  <td>{item.date}</td>
                  <td>{money(item.amount)}</td>
                  <td>
                    <button
                      className="delete-btn"
                      onClick={() => deleteTransaction(item.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="6">No transactions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <footer>
        <p>Expense Tracker | React JS Project</p>
      </footer>
    </div>
  );
}

export default App;
