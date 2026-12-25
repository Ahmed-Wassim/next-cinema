import { redirect } from "next/navigation";

export default function SeatsLayoutRedirect() {
  redirect("/dashboard/seats");
}
