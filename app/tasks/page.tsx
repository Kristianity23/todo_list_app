"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  createTask,
  deleteTask,
  fetchTasksForUser,
  getCurrentUser,
  seedDemoData,
  setCurrentUser,
  Task,
  TaskStatus,
  updateTask,
  User,
} from "../lib/storage";

const statusOptions: TaskStatus[] = ["Pending", "In Progress", "Completed"];

export default function TasksPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("Pending");
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    seedDemoData();

    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.replace("/login");
      return;
    }

    setUser(currentUser);

    const loadTasks = async () => {
      const fetchedTasks = await fetchTasksForUser(currentUser.id);
      setTasks(fetchedTasks);
      setMounted(true);
    };

    loadTasks();
  }, [router]);

  const refreshTasks = async () => {
    if (!user) return;
    const fetchedTasks = await fetchTasksForUser(user.id);
    setTasks(fetchedTasks);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user || !title.trim() || !description.trim()) return;

    try {
      if (editingId) {
        await updateTask(editingId, user.id, {
          title: title.trim(),
          description: description.trim(),
          status,
        });
        setEditingId(null);
      } else {
        await createTask({
          userId: user.id,
          title: title.trim(),
          description: description.trim(),
          status,
          createdAt: new Date().toISOString().slice(0, 10),
        });
      }

      setTitle("");
      setDescription("");
      setStatus("Pending");
      await refreshTasks();
    } catch (error) {
      console.error(error);
    }
  };

  const startEditing = (task: Task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    setStatus(task.status);
  };

  const handleDelete = async (taskId: string) => {
    if (!user) return;
    await deleteTask(taskId, user.id);
    await refreshTasks();
  };

  const logout = () => {
    setCurrentUser(null);
    router.push("/login");
  };

  if (!mounted || !user) {
    return null;
  }

  const pendingCount = tasks.filter((task) => task.status === "Pending").length;
  const inProgressCount = tasks.filter((task) => task.status === "In Progress").length;
  const completedCount = tasks.filter((task) => task.status === "Completed").length;

  return (
    <main className="min-h-screen bg-slate-100">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-sm text-slate-500">Task manager</p>
            <h1 className="text-xl font-semibold text-slate-900">{user.name}</h1>
          </div>
          <div className="flex gap-2">
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-300 px-4 py-2 font-medium text-slate-100 transition bg-indigo-600 hover:bg-indigo-700"
            >
              Dashboard
            </Link>
            <button
              onClick={logout}
              className="rounded-xl border border-slate-300 px-4 py-2 font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">Pending</p>
            <p className="mt-2 text-3xl font-semibold text-amber-600">{pendingCount}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">In Progress</p>
            <p className="mt-2 text-3xl font-semibold text-blue-600">{inProgressCount}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">Completed</p>
            <p className="mt-2 text-3xl font-semibold text-emerald-600">{completedCount}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[360px_1fr]">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-xl font-semibold text-slate-900">
              {editingId ? "Edit Task" : "Add New Task"}
            </h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Task Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  placeholder="Enter task title"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className="min-h-32 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  placeholder="Describe the task"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Status</label>
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value as TaskStatus)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  {statusOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700"
              >
                {editingId ? "Update Task" : "Add Task"}
              </button>
            </form>
          </div>

          <div className="space-y-4">
            {tasks.map((task) => (
              <article key={task.id} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-slate-900">{task.title}</h3>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {task.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{task.description}</p>
                    <p className="mt-3 text-xs text-slate-400">Created: {task.createdAt}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => startEditing(task)}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-100 transition bg-green-500 hover:bg-green-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="rounded-xl bg-rose-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
