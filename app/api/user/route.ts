import { NextRequest, NextResponse } from "next/server";
import User from "@/database/user.model";
import { verifyToken } from "@clerk/backend";
import getUserEmail from "@/lib/getUserEmail";
import connectDB from "@/database/mongodb";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Missing Authorization" },
        { status: 401 }
      );
    }

    const token = authHeader.replace("Bearer ", "");

    // 2) 🔥 验证 token（Expo 必须要这样）
    let clerkUserId = "";
    let clerkUserEmail: string | null = "";

    try {
      const decoded = await verifyToken(token, {
        secretKey: process.env.CLERK_SECRET_KEY!, // 只传 secretKey
      });

      clerkUserId = decoded.sub;
      clerkUserEmail = await getUserEmail(clerkUserId);

      console.log("decoded", decoded, clerkUserEmail);
    } catch (err) {
      console.error("Invalid Clerk token:", err);
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    // 4) 查找用户是否存在（按 token ID）
    let user = await User.findById(clerkUserId);

    if (user) {
      // 🔥 权限检查
      // 用户只能操作自己的数据，所以只允许操作 user = 自己
      user.updatedAt = new Date();

      await user.save();

      return NextResponse.json(
        { message: "User found", user },
        { status: 200 }
      );
    }

    // 5) 用户不存在 → 创建
    const newUser = await User.create({
      _id: clerkUserId,
      email: clerkUserEmail || "",
      name: "",
      imageUrl: "",
      bio: "",
    });

    return NextResponse.json(
      { message: "New user created", user: newUser },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in /api/user:", error);
    return NextResponse.json(
      {
        error: "Internal Server Error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
