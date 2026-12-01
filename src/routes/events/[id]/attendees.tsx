import { defineFileRoute } from "@solidjs/router/fs";
import { int, type RouteProps } from "@solidjs/router";
import { usePageTitle } from "../../../components/page_title";

export const route = defineFileRoute("/events/:id/attendees", {
  matchFilters: { id: int },
});

export default function EventAttendeesPage(props: RouteProps<typeof route>) {
  usePageTitle(() => `Attendees for Event ${props.params.id}`);

  return (
    <div>
      <h1>Attendees for Event {props.params.id}</h1>
    </div>
  );
}
