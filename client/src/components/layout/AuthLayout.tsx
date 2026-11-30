import type { ReactNode } from "react";
import { Activity, ShieldCheck } from "lucide-react";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  description: string;
}

export default function AuthLayout({
  children,
  title,
  description,
}: AuthLayoutProps) {
  return (
    <main className="flex min-h-screen bg-[#f5f8f7]">
      <section className="flex w-full items-center justify-center px-5 py-12 lg:w-1/2">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-600 text-white">
              <Activity size={24} strokeWidth={2.5} />
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              sweety<span className="text-teal-600">.</span>
            </span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {description}
            </p>
          </div>

          {children}

          <p className="mt-10 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} Sweety. Your health, your insights.
          </p>
        </div>
      </section>

      <aside className="relative hidden overflow-hidden bg-[#0f766e] lg:flex lg:w-1/2 lg:flex-col lg:justify-between lg:p-14">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-24 h-[30rem] w-[30rem] rounded-full border border-white/10" />
        <div className="absolute right-20 top-1/3 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 text-sm font-medium text-teal-100">
            <ShieldCheck size={18} />
            Private health tracking
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="mb-6 inline-flex rounded-2xl bg-white/10 p-4 text-white">
            <Activity size={36} />
          </div>

          <h2 className="text-4xl font-bold leading-tight tracking-tight text-white">
            Measure Glucose
          </h2>

          <p className="mt-5 max-w-md text-base leading-7 text-teal-50/80">
           Keep yourself healthy.
          </p>
        </div>

        <p className="relative z-10 text-sm text-teal-100/70">
          Simple tracking
        </p>
      </aside>
    </main>
  );
}
