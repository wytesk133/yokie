import { paths } from "../router";
import { usePageTitle } from "../components/page_title";

export default function NotFoundPage() {
  usePageTitle(() => "Not Found");

  return (
    <>
      <h1>Bleh!</h1>
      <a href={paths()}>Back to home</a>
    </>
  );
}
