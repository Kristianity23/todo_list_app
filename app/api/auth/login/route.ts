import { NextResponse } from "next/server";
import { comparePasswords } from "../../../lib/auth";
import { initDb } from "../../../lib/db";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 },
      );
    }

    const connection = await initDb();
    const [rows] = await connection.query(
      "SELECT id, name, email, password FROM users WHERE LOWER(email) = LOWER(?)",
      [normalizedEmail],
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 },
      );
    }

    const user = rows[0] as {
      id: string;
      name: string;
      email: string;
      password: string;
    };

    const isValid = await comparePasswords(password, user.password);

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 },
      );
    }

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Unable to log in right now." },
      { status: 500 },
    );
  }
}
