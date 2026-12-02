import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
  users: {
    ownedEvents: r.many.events(),
    eventAttendance: r.many.eventAttendance(),
  },
  events: {
    organizer: r.one.users({
      from: r.events.organizerId,
      to: r.users.id,
    }),
    eventAttendance: r.many.eventAttendance(),
  },
  eventAttendance: {
    event: r.one.events({
      from: r.eventAttendance.eventId,
      to: r.events.id,
    }),
    user: r.one.users({
      from: r.eventAttendance.userId,
      to: r.users.id,
    }),
  },
}));
