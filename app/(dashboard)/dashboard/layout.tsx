import { DashboardPageTransition } from "@/components/dashboard-page-transition";
import { DashboardShellHost } from "@/components/templates/template-hosts";
import { AuthInitializer } from "@/components/auth-initializer";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthInitializer>
      <DashboardShellHost>
        <DashboardPageTransition>{children}</DashboardPageTransition>
      </DashboardShellHost>
    </AuthInitializer>
  );
}
