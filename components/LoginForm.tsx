"use client";

import { useActionState, useState } from "react";
import { loginAction, type LoginActionState } from "@/app/login/actions";
import { FormMessage } from "@/components/FormMessage";

const INITIAL_STATE: LoginActionState = {};

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function fillDemoAccount(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
  }

  return (
    <div className="w-full max-w-md space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Sign in to StockFlow
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Enter your credentials to access the inventory dashboard.
          </p>
        </div>

        {state.error && (
          <FormMessage type="error" message={state.error} className="mb-5" />
        )}

        <form action={formAction} className="space-y-4" noValidate>
          {redirectTo && (
            <input type="hidden" name="from" value={redirectTo} />
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@inventory.com"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {state.fieldErrors?.email && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {state.fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {state.fieldErrors?.password && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {state.fieldErrors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>

      {/* Seeded demo accounts helper for evaluation */}
      <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 text-xs text-slate-700">
        <p className="font-semibold text-indigo-900">
          Seeded Test Accounts (Click to Autofill)
        </p>
        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => fillDemoAccount("admin@inventory.com", "Admin@123")}
            className="rounded-lg border border-purple-200 bg-white p-2.5 text-left transition hover:border-purple-300 hover:bg-purple-50/50"
          >
            <span className="inline-block rounded-full bg-purple-100 px-2 py-0.5 text-[11px] font-semibold text-purple-800">
              Admin
            </span>
            <p className="mt-1 font-medium text-slate-900">
              admin@inventory.com
            </p>
            <p className="text-slate-500">Admin@123</p>
          </button>

          <button
            type="button"
            onClick={() => fillDemoAccount("user@inventory.com", "User@123")}
            className="rounded-lg border border-blue-200 bg-white p-2.5 text-left transition hover:border-blue-300 hover:bg-blue-50/50"
          >
            <span className="inline-block rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
              User
            </span>
            <p className="mt-1 font-medium text-slate-900">
              user@inventory.com
            </p>
            <p className="text-slate-500">User@123</p>
          </button>
        </div>
      </div>
    </div>
  );
}
