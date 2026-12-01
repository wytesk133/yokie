import { type ParentProps } from "solid-js";

interface EventFormProps extends ParentProps {
  id?: number;
}

export function EventForm(props: EventFormProps) {
  return (
    <div>
      <p>Form for event #{props.id ?? "New"}</p>
    </div>
  );
}
