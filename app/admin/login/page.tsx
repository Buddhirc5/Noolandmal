import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { getAdmin, localAdminLogin } from "@/lib/server/auth";
import { rateLimit } from "@/lib/server/rate-limit";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

async function login(formData: FormData) {
  "use server";
  if (!(await rateLimit("admin-login", 8, 600))) redirect("/admin/login?error=rate");
  const ok = await localAdminLogin(String(formData.get("password") ?? ""));
  redirect(ok ? "/admin" : "/admin/login?error=1");
}

export default async function AdminLogin({ searchParams }: PageProps<"/admin/login">) {
  if (await getAdmin()) redirect("/admin");
  const { error } = await searchParams;
  return (
    <div className="flex min-h-dvh items-center justify-center bg-ivory p-4">
      <div className="card w-full max-w-sm p-7">
        <Logo variant="horizontal" size={30} />
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-green-900">Studio admin</h1>
          <form action={login} className="mt-6 space-y-3">
            <p className="text-sm text-muted">Enter the studio password{process.env.NODE_ENV !== "production" && !process.env.ADMIN_PASSWORD ? " (default: admin)" : ""}.</p>
            <label className="label" htmlFor="password">
              Password
            </label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
            {error && <p role="alert" className="text-sm text-danger">{error === "rate" ? "Too many attempts. Try again in 10 minutes." : "Incorrect password."}</p>}
            <button className="btn-primary w-full">Sign in</button>
          </form>
      </div>
    </div>
  );
}
