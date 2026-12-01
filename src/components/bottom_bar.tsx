import { paths } from "../router";

export function BottomBar() {
  return (
    <div>
      <ul>
        <li>
          <a href={paths.home()}>Home</a>
        </li>
        <li>
          <a href={paths.me()}>Me</a>
        </li>
      </ul>
    </div>
  );
}
