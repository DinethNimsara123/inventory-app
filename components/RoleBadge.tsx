import type { UserRole } from "@/lib/users";

interface RoleBadgeProps {
  role: UserRole;
  className?: string;
}

export function RoleBadge({ role, className = "" }: RoleBadgeProps) {
  const isAdmin = role === "admin";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
        isAdmin
          ? "border border-purple-200 bg-purple-100 text-purple-800"
          : "border border-blue-200 bg-blue-100 text-blue-800"
      } ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isAdmin ? "bg-purple-600" : "bg-blue-600"
        }`}
        aria-hidden="true"
      />
      {role}
    </span>
  );
}
