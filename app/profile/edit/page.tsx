import { getProfile } from "@/services/user.service";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import EditProfileForm from "./edit-profile-form";

export default async function EditProfilePage() {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();
  let user;

  try {
    user = await getProfile({ cookieHeader });
  } catch {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:py-10">
      <div className="mx-auto max-w-lg rounded-3xl border border-border/80 bg-card shadow-sm">
        <EditProfileForm user={user} />
      </div>
    </main>
  );
}
