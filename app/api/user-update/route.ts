import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/database/mongodb";
import User from "@/database/user.model";
import { verifyToken } from "@clerk/backend";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    // 1) 获取 Authorization header
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Missing Authorization header" },
        { status: 401 }
      );
    }

    const token = authHeader.replace("Bearer ", "");

    // 2) 验证 token
    let clerkUserId: string;
    try {
      const decoded = await verifyToken(token, {
        secretKey: process.env.CLERK_SECRET_KEY!,
      });
      clerkUserId = decoded.sub;
      console.log("clerkUserId", clerkUserId);
    } catch (err) {
      console.error("Invalid Clerk token:", err);
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    // 3) 解析请求 body
    const body = await req.json();
    const { name, bio, imageUrl } = body;

    // 4) 查询数据库
    const user = await User.findById(clerkUserId);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 🔥 权限控制：只能修改自己的数据（token 已经保证 clerkUserId 是登录用户）
    // 所以这里无需检查 body.clerkUserId

    // 5) 更新字段
    if (name !== undefined) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (imageUrl !== undefined) user.imageUrl = imageUrl;
    user.updatedAt = new Date();

    await user.save();

    return NextResponse.json(
      { message: "User updated successfully", user },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in /api/user-update:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
