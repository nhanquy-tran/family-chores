import { APP_NAME } from "@fc/shared";
import { tagline } from "@/lib/tagline";

export default function Home() {
  return (
    <main>
      <h1>{APP_NAME}</h1>
      <p>{tagline()}</p>
    </main>
  );
}
