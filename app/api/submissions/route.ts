import { getAllSubmissions } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const submissions = await getAllSubmissions();
    return NextResponse.json({ submissions });
  } catch (error) {
    console.error("Submissions fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch submissions" },
      { status: 500 }
    );
  }
}
