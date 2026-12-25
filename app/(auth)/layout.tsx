import { AuthLayoutHost } from "@/components/templates/template-hosts";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthLayoutHost>{children}</AuthLayoutHost>;
}
