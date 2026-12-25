import { StorefrontLayoutHost } from "@/components/templates/template-hosts";

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StorefrontLayoutHost>{children}</StorefrontLayoutHost>;
}
