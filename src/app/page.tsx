import Link from "next/link";

/**
 * Home Page - Public landing page
 * Introduces the project and provides login/signup CTAs.
 */
export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 px-4 py-24 text-white">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Data Portal
          </h1>
          <p className="mt-4 text-lg text-primary-100">
            Learn Supabase, PostgreSQL, Authentication, and Role-Based Access
            Control with a real full-stack application.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/signup" className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-primary-700 shadow hover:bg-primary-50">
              Get Started
            </Link>
            <Link href="/login" className="rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">
              User Login
            </Link>
            <Link href="/admin/login" className="rounded-lg border border-amber-300/50 bg-amber-400/20 px-6 py-3 text-sm font-semibold text-amber-100 hover:bg-amber-400/30">
              Admin Login
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="mx-auto max-w-4xl px-4 py-16">
        <h2 className="text-2xl font-bold text-gray-900">About This Project</h2>
        <p className="mt-4 text-gray-600 leading-relaxed">
          Data Portal is an educational full-stack web application designed to teach
          you how Supabase works with PostgreSQL databases, user authentication, and
          role-based access control. Admins can upload Excel files that get stored in
          PostgreSQL, while regular users can view the data after verifying their email.
        </p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Supabase Auth",
              desc: "Email/password signup with email verification, password reset, and session management.",
              icon: "🔐",
            },
            {
              title: "PostgreSQL + RLS",
              desc: "Row Level Security policies ensure users only access data they're permitted to see.",
              icon: "🗄️",
            },
            {
              title: "Excel Upload",
              desc: "Admins upload .xlsx/.csv files that are parsed and inserted into database tables.",
              icon: "📊",
            },
            {
              title: "Role-Based Access",
              desc: "Admin and User roles with separate dashboards and middleware route protection.",
              icon: "👥",
            },
            {
              title: "Next.js 15",
              desc: "App Router, Server Components, Server Actions, and middleware for modern React.",
              icon: "⚡",
            },
            {
              title: "Type Safety",
              desc: "TypeScript throughout with Zod validation for all forms and data operations.",
              icon: "🛡️",
            },
          ].map((feature) => (
            <div key={feature.title} className="card">
              <span className="text-2xl">{feature.icon}</span>
              <h3 className="mt-3 font-semibold text-gray-900">{feature.title}</h3>
              <p className="mt-2 text-sm text-gray-600">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="border-t border-gray-200 bg-white px-4 py-16">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-2xl font-bold text-gray-900">Tech Stack</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {[
              "Next.js 15",
              "TypeScript",
              "Tailwind CSS",
              "Supabase",
              "PostgreSQL",
              "React Hook Form",
              "Zod",
              "XLSX",
            ].map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
