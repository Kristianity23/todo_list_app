export type User = {
  id: string;
  name: string;
  email: string;
};

export type TaskStatus = "Pending" | "In Progress" | "Completed";

export type Task = {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
};

const CURRENT_USER_KEY = "todo-app-current-user";

function isBrowser() {
  return typeof window !== "undefined";
}

function readStorage<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;

  try {
    const stored = window.localStorage.getItem(key);
    if (!stored) return fallback;
    return JSON.parse(stored) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  if (!isBrowser()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function seedDemoData() {
  // Kept for compatibility with existing pages.
}

export function getCurrentUser(): User | null {
  return readStorage<User | null>(CURRENT_USER_KEY, null);
}

export function setCurrentUser(user: User | null) {
  writeStorage(CURRENT_USER_KEY, user);
}

export async function loginUser(email: string, password: string) {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Login failed.");
  }

  const user = data.user as User;
  setCurrentUser(user);
  return user;
}

export async function registerUser(name: string, email: string, password: string) {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Registration failed.");
  }

  const user = data.user as User;
  setCurrentUser(user);
  return user;
}

export async function fetchTasksForUser(userId: string) {
  const response = await fetch(`/api/tasks?userId=${encodeURIComponent(userId)}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to load tasks.");
  }

  return data.tasks as Task[];
}

export async function createTask(task: Omit<Task, "id">) {
  const response = await fetch("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to create task.");
  }

  return data.task as Task;
}

export async function updateTask(taskId: string, userId: string, updates: Partial<Task>) {
  const response = await fetch(`/api/tasks/${taskId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, ...updates }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to update task.");
  }

  return data;
}

export async function deleteTask(taskId: string, userId: string) {
  const response = await fetch(`/api/tasks/${taskId}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to delete task.");
  }

  return data;
}
