import { redirect } from "next/navigation";
import { getSession, getValidSession } from "@/lib/auth";
import { LoginForm } from "@/components/login-form";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Ingresar",
};

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    const valid = await getValidSession();
    if (valid) redirect("/inicio");
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm animate-in">
        <LoginForm />
      </div>
    </main>
  );
}
