import { Modal } from "../../../components/modal";
import { createSignal } from "solid-js";
import { defineFileRoute } from "@solidjs/router/fs";
import { int, type RouteProps } from "@solidjs/router";
import { paths } from "../../../router";
import { usePageTitle } from "../../../components/page_title";

export const route = defineFileRoute("/events/:id", {
  matchFilters: { id: int },
});

export default function EventPage(props: RouteProps<typeof route>) {
  usePageTitle(() => `Event ${props.params.id}`);
  const [isModalOpen, setIsModalOpen] = createSignal(false);

  return (
    <div>
      <h1>Event {props.params.id}</h1>
      <a href={paths.events(Number(props.params.id)).edit()}>Edit</a>
      <button onClick={() => setIsModalOpen(true)}>Pay</button>
      <Modal open={isModalOpen()}>
        <p>Make payment</p>
        <button onClick={() => setIsModalOpen(false)}>Close</button>
      </Modal>
    </div>
  );
}
