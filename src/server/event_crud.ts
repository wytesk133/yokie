import { EventType } from "../types/event";
import { and, eq } from "drizzle-orm";
import { db } from "./database";
import { events, eventAttendance } from "../database/schema";
import { getCurrentUserId } from "./cookie";
import { paths } from "../router";
import { query } from "@solidjs/router";
import { redirect } from "@solidjs/web";

export interface EventAttendee {
  name: string;
  isPaid: boolean;
}

export interface EventVisibleInfo {
  id: number;
  name: string;
  type: EventType;
  organizer: string;
  startTime: number;
  endTime: number;
  location: string;
  link: string;
  price: number;
  capacity: number;
  description: string;
  attendees: EventAttendee[];
  status: string;
}

export interface Attendance {
  eventId: number;
  isBooked: boolean;
  isPaid: boolean;
}

interface EventAutofill {
  location: string[];
}

const getEventScheduleCacheKey = "getEventSchedule";
const getEventDetailsCacheKey = "getEventDetails";
const getMyUpcomingEventsCacheKey = "getMyUpcomingEvents";
const getMyPastEventsCacheKey = "getMyPastEvents";
const getEventAutofillCacheKey = "getEventAutofill";

const mockEvent: EventVisibleInfo = {
  id: 1,
  name: "Yo",
  type: "yoga",
  organizer: "A",
  startTime: Date.parse("02 Jan 2027 09:00:00 +0800"),
  endTime: Date.parse("02 Jan 2027 10:00:00 +0800"),
  location: "",
  link: "https://example.com/",
  price: 0,
  capacity: 10,
  description: "TBD",
  attendees: [],
  status: "Booked",
};

export const getEventSchedule = query(async (): Promise<EventVisibleInfo[]> => {
  "use server";
  return [mockEvent];
}, getEventScheduleCacheKey);

export const getEventDetails = query(async (): Promise<EventVisibleInfo> => {
  "use server";
  return mockEvent;
}, getEventDetailsCacheKey);

export const getMyUpcomingEvents = query(async (): Promise<EventVisibleInfo[]> => {
  "use server";
  return [];
}, getMyUpcomingEventsCacheKey);

export const getMyPastEvents = query(async (): Promise<EventVisibleInfo[]> => {
  "use server";
  return [];
}, getMyPastEventsCacheKey);

export const getEventAutofill = query(async (): Promise<EventAutofill> => {
  "use server";
  return { location: [] };
}, getEventAutofillCacheKey);

export async function createEvent(eventInfo: EventVisibleInfo): Promise<void> {
  "use server";
  await getCurrentUserId();
  return redirect(paths.events(eventInfo.id)());
}

export async function updateEvent(eventInfo: EventVisibleInfo): Promise<void> {
  "use server";
  await getCurrentUserId();
  return redirect(paths.events(eventInfo.id)());
}

export async function cancelEvent(eventId: number): Promise<void> {
  "use server";
  const currentUser = await getCurrentUserId();
  if (!currentUser) return;
  await db()
    .update(events)
    .set({ isCanceled: true })
    .where(and(eq(events.id, eventId), eq(events.organizerId, currentUser)));
  return redirect(paths.events.manage());
}

export async function updateAttendance(options: Attendance): Promise<void> {
  "use server";
  const currentUser = await getCurrentUserId();
  if (!currentUser) return;
  await db().insert(eventAttendance).values({
    eventId: options.eventId,
    userId: currentUser,
    isBooked: options.isBooked,
    isPaid: options.isPaid,
  });
  return redirect(paths.events(options.eventId)());
}
