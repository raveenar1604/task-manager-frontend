import { useCallback, useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    throw new Error("The task service could not complete the request.");
  }

  return response.status === 204 ? null : response.json();
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("loading");

  const loadTasks = useCallback(async () => {
    try {
      setTasks(await request("/api/tasks"));
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    // The state updates happen after the asynchronous API request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadTasks();
  }, [loadTasks]);

  async function addTask(event) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const task = await request("/api/tasks", {
      method: "POST",
      body: JSON.stringify({ title: trimmedTitle }),
    });
    setTasks((current) => [...current, task]);
    setTitle("");
  }

  async function toggleTask(task) {
    const updated = await request(`/api/tasks/${task.id}`, {
      method: "PUT",
      body: JSON.stringify({ completed: !task.completed }),
    });
    setTasks((current) =>
      current.map((item) => (item.id === task.id ? updated : item)),
    );
  }

  async function deleteTask(taskId) {
    await request(`/api/tasks/${taskId}`, { method: "DELETE" });
    setTasks((current) => current.filter((task) => task.id !== taskId));
  }

  return (
    <main className="app-shell">
      <section className="task-panel">
        <p className="eyebrow">Task Manager</p>
        <h1>Keep today moving.</h1>
        <p className="intro">
          A simple React client connected to our FastAPI microservice.
        </p>

        <form className="task-form" onSubmit={addTask}>
          <label htmlFor="task-title">New task</label>
          <div className="input-row">
            <input
              id="task-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What needs doing?"
            />
            <button type="submit">Add task</button>
          </div>
        </form>

        {status === "loading" && <p role="status">Loading tasks…</p>}
        {status === "error" && (
          <div className="error" role="alert">
            <p>We couldn’t reach the task service.</p>
            <button type="button" onClick={loadTasks}>
              Try again
            </button>
          </div>
        )}
        {status === "ready" && tasks.length === 0 && (
          <p className="empty">No tasks yet. Add the first one above.</p>
        )}
        {status === "ready" && tasks.length > 0 && (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className={task.completed ? "complete" : ""}>
                <button
                  type="button"
                  className="task-title"
                  onClick={() => toggleTask(task)}
                  aria-label={`Mark ${task.title} as ${
                    task.completed ? "incomplete" : "complete"
                  }`}
                >
                  <span className="check" aria-hidden="true">
                    {task.completed ? "✓" : ""}
                  </span>
                  {task.title}
                </button>
                <button
                  type="button"
                  className="delete"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Delete ${task.title}`}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
