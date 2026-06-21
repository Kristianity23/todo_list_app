"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { fetchTasksForUser, getCurrentUser, seedDemoData, setCurrentUser, Task, User } from "../lib/storage";

export default function DashboardPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    seedDemoData();

    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.replace("/login");
      return;
    }

    setUser(currentUser);

    const loadTasks = async () => {
      try {
        const fetchedTasks = await fetchTasksForUser(currentUser.id);
        setTasks(fetchedTasks);
      } finally {
        setMounted(true);
      }
    };

    loadTasks();
  }, [router]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.status === "Completed").length;
    const inProgress = tasks.filter((task) => task.status === "In Progress").length;
    const pending = tasks.filter((task) => task.status === "Pending").length;

    return { total, completed, inProgress, pending };
  }, [tasks]);

  const logout = () => {
    setCurrentUser(null);
    router.push("/login");
  };

  if (!mounted || !user) {
    return null;
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-sm text-slate-500">Welcome</p>
            <h1 className="text-xl font-semibold text-slate-900">{user.name}</h1>
          </div>
          <div className="flex gap-2">
            <Link
              href="/tasks"
              className="rounded-xl bg-indigo-600 px-4 py-2 font-medium text-white transition hover:bg-indigo-700"
            >
              Manage Tasks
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
        <div className="grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">Total Tasks</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{stats.total}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">Pending</p>
            <p className="mt-2 text-3xl font-semibold text-amber-600">{stats.pending}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">In Progress</p>
            <p className="mt-2 text-3xl font-semibold text-blue-600">{stats.inProgress}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">Completed</p>
            <p className="mt-2 text-3xl font-semibold text-emerald-600">{stats.completed}</p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Your recent tasks</p>
              <h2 className="text-2xl font-semibold text-slate-900">Task overview</h2>
            </div>
            <Link href="/tasks" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
              View all tasks
            </Link>
          </div>

          <div className="mt-6 space-y-3">
            {tasks.slice(0, 5).map((task) => (
              <div key={task.id} className="flex flex-col gap-2 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900">{task.title}</h3>
                  <p className="text-sm text-slate-500">{task.description}</p>
                </div>
                <span className="inline-flex w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
