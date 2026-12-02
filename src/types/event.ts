export const EVENT_TYPES = ["yoga", "reformer", "matPilates", "party", "other"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

interface EventTypeDisplay {
  name: string;
  icon: string;
}

const EVENT_TYPE_DISPLAY = {
  yoga: { name: "Yoga", icon: "icon-yoga" },
  reformer: { name: "Reformer", icon: "icon-reformer" },
  matPilates: { name: "Mat Pilates", icon: "icon-mat" },
  party: { name: "Mat Pilates", icon: "icon-party" },
  other: { name: "Other", icon: "icon-other" },
} as const satisfies Record<EventType, EventTypeDisplay>;

export function getEventTypeDisplay(eventType: EventType): EventTypeDisplay {
  if (eventType in EVENT_TYPE_DISPLAY) {
    return EVENT_TYPE_DISPLAY[eventType];
  }
  return EVENT_TYPE_DISPLAY.other;
}
