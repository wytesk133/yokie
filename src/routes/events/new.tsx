import { EventForm } from "../../components/event_form";
import { usePageTitle } from "../../components/page_title";

export default function CreateEventPage() {
  usePageTitle(() => "Create Event");

  return (
    <div>
      <h1>Create Event</h1>
      <EventForm />
    </div>
  );
}
