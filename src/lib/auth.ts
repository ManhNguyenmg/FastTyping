import { getServerSession as getSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export { authOptions };

export async function auth() {
  return await getSession(authOptions);
}
