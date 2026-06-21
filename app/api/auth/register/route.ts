import { NextResponse } from "next/server";
import { initDb } from "../../../lib/db";
import { hashPassword } from "../../../lib/auth";

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json();
    const normalizedName = name?.trim();
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedName || !normalizedEmail || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 },
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 },
      );
    }

    const connection = await initDb();
    const [existingRows] = await connection.query(
      "SELECT id FROM users WHERE LOWER(email) = LOWER(?)",
      [normalizedEmail],
    );

    if (Array.isArray(existingRows) && existingRows.length > 0) {
      return NextResponse.json(
        { error: "A user with that email already exists." },
        { status: 409 },
      );
    }

    const id = crypto.randomUUID();
    const hashedPassword = await hashPassword(password);

    await connection.query(
      "INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)",
      [id, normalizedName, normalizedEmail, hashedPassword],
    );

    return NextResponse.json(
      {
        user: {
          id,
          name: normalizedName,
          email: normalizedEmail,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Unable to register user right now." },
      { status: 500 },
    );
  }
}
