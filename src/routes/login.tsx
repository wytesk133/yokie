import { handleLogin } from "../server/session";
import { usePageTitle } from "../components/page_title";

export default function LoginPage() {
  usePageTitle(() => "Sign In");

  return <button onClick={() => handleLogin()}>Sign in</button>;
}
