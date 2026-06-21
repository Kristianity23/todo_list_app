import { NextResponse } from "next/server";
import { initDb } from "../../lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "A user id is required." },
        { status: 400 },
      );
    }

    const connection = await initDb();
    const [rows] = await connection.query(
      "SELECT id, user_id AS userId, title, description, status, created_at AS createdAt FROM tasks WHERE user_id = ? ORDER BY created_at DESC, id DESC",
      [userId],
    );

    return NextResponse.json({ tasks: rows }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Unable to fetch tasks right now." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const { userId, title, description, status, createdAt } = await request.json();

    if (!userId || !title || !description || !status || !createdAt) {
      return NextResponse.json(
        { error: "Missing task information." },
        { status: 400 },
      );
    }

    const connection = await initDb();
    const taskId = crypto.randomUUID();

    await connection.query(
      "INSERT INTO tasks (id, user_id, title, description, status, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      [taskId, userId, title.trim(), description.trim(), status, createdAt],
    );

    return NextResponse.json(
      {
        task: {
          id: taskId,
          userId,
          title: title.trim(),
          description: description.trim(),
          status,
          createdAt,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Unable to create task right now." },
      { status: 500 },
    );
  }
}
