import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { getSession } from "@/lib/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  // Defense-in-depth alongside middleware: redirect signed-in users to /dashboard
  const session = await getSession();
  if (session) {
    redirect("/dashboard");
  }

  const { from } = await searchParams;

  return (
    <div className="flex min-h-[calc(100vh-9rem)] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <LoginForm redirectTo={from} />
    </div>
  );
}
