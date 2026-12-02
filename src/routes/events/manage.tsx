import { usePageTitle } from "../../components/page_title";
import { paths } from "../../router";

export default function ManageEventsPage() {
  usePageTitle(() => "Manage Events");

  return (
    <div>
      <h1>Your Events</h1>
      <p>
        <a href={paths.events(1)()}>Event 1</a>
      </p>
      <p>
        <a href={paths.events(1).attendees()}>(Attendee details)</a>
      </p>
    </div>
  );
}
