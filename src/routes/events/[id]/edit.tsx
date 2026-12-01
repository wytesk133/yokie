import { EventForm } from "../../../components/event_form";
import { defineFileRoute } from "@solidjs/router/fs";
import { int, type RouteProps } from "@solidjs/router";
import { usePageTitle } from "../../../components/page_title";

export const route = defineFileRoute("/events/:id/edit", {
  matchFilters: { id: int },
});

export default function EditEventPage(props: RouteProps<typeof route>) {
  usePageTitle(() => `Edit Event ${props.params.id}`);

  return (
    <div>
      <h1>Edit Event {props.params.id}</h1>
      <EventForm id={Number(props.params.id)} />
    </div>
  );
}
