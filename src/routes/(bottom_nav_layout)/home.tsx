import { usePageTitle } from "../../components/page_title";
import { paths } from "../../router";

export default function HomePage() {
  usePageTitle(() => "Home");

  return (
    <div>
      <h1>Yo!</h1>
      <ul>
        <li>
          <a href={paths.events.new()}>New</a>
        </li>
        <li>
          <a href={paths.events.manage()}>Manage</a>
        </li>
      </ul>
    </div>
  );
}
