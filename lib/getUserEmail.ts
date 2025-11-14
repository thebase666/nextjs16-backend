import { createClerkClient } from "@clerk/backend";

// 创建 Clerk 客户端
const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY!, // 使用你的 Clerk Secret Key
});

// 获取用户的 email 地址
async function getUserEmail(userId: string): Promise<string | null> {
  try {
    // 从 Clerk 获取用户对象
    const user = await clerkClient.users.getUser(userId);

    // 确保用户有 email 地址
    if (user.emailAddresses && user.emailAddresses.length > 0) {
      return user.emailAddresses[0].emailAddress; // 返回第一个 email
    } else {
      return null; // 如果没有 email
    }
  } catch (error) {
    console.error("Error fetching user email from Clerk:", error);
    return null; // 发生错误时返回 null
  }
}

export default getUserEmail;
