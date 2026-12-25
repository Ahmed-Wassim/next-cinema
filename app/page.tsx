import {
  HomeViewHost,
  StorefrontLayoutHost,
} from "@/components/templates/template-hosts";

export default function Root() {
  return (
    <StorefrontLayoutHost>
      <HomeViewHost />
    </StorefrontLayoutHost>
  );
}
