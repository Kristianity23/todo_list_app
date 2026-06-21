import { NextResponse } from "next/server";
import { initDb } from "../../../lib/db";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { userId, title, description, status } = await request.json();

    if (!userId || !title || !description || !status) {
      return NextResponse.json(
        { error: "Missing task information." },
        { status: 400 },
      );
    }

    const connection = await initDb();
    const [existingRows] = await connection.query(
      "SELECT id FROM tasks WHERE id = ? AND user_id = ?",
      [id, userId],
    );

    if (!Array.isArray(existingRows) || existingRows.length === 0) {
      return NextResponse.json(
        { error: "Task not found or access denied." },
        { status: 404 },
      );
    }

    await connection.query(
      "UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?",
      [title.trim(), description.trim(), status, id],
    );

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Unable to update task right now." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { userId } = await request.json().catch(() => ({}));

    if (!userId) {
      return NextResponse.json(
        { error: "A user id is required." },
        { status: 400 },
      );
    }

    const connection = await initDb();
    const [existingRows] = await connection.query(
      "SELECT id FROM tasks WHERE id = ? AND user_id = ?",
      [id, userId],
    );

    if (!Array.isArray(existingRows) || existingRows.length === 0) {
      return NextResponse.json(
        { error: "Task not found or access denied." },
        { status: 404 },
      );
    }

    await connection.query("DELETE FROM tasks WHERE id = ?", [id]);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Unable to delete task right now." },
      { status: 500 },
    );
  }
}
