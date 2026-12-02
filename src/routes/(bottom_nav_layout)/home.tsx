import { For, Show } from "solid-js";
import { Temporal } from "temporal-polyfill";
import { type EventVisibleInfo, getEventSchedule } from "../../server/event_crud";
import { createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import { getEventTypeDisplay } from "../../types/event";
import { paths } from "../../router";
import { surprise } from "./home.module.css";
import { usePageTitle } from "../../components/page_title";

interface WeekSchedule {
  startDate: Temporal.PlainDate;
  endDate: Temporal.PlainDate;
  events: EventVisibleInfo[];
}

function getMonday(ms: number): Temporal.PlainDate {
  const date = Temporal.Instant.fromEpochMilliseconds(ms)
    .toZonedDateTimeISO(env.VITE_TIME_ZONE)
    .toPlainDate();
  return date.subtract({ days: date.dayOfWeek - 1 });
}

function isBeforeOrEqual(a: Temporal.PlainDate, b: Temporal.PlainDate) {
  return Temporal.PlainDate.compare(a, b) <= 0;
}

function groupEventsByWeek(events: EventVisibleInfo[]): WeekSchedule[] {
  const todayMs = Temporal.Now.instant().epochMilliseconds;
  const startMonday = getMonday(todayMs);
  let endMonday = startMonday;

  const byWeek = Map.groupBy(events, (e) => {
    let monday = getMonday(e.startTime);
    if (isBeforeOrEqual(endMonday, monday)) endMonday = monday;
    return monday.toString();
  });

  const weeks: WeekSchedule[] = [];
  for (
    let monday = startMonday;
    isBeforeOrEqual(monday, endMonday);
    monday = monday.add({ weeks: 1 })
  ) {
    weeks.push({
      startDate: monday,
      endDate: monday.add({ days: 6 }),
      events: byWeek.get(monday.toString()) ?? [],
    });
  }
  return weeks;
}

function includesNewYear(week: WeekSchedule): boolean {
  if (!isBeforeOrEqual(week.startDate, week.endDate)) return false;

  if (week.startDate.month === 1 && week.startDate.day === 1) {
    return true;
  }

  return week.endDate.year > week.startDate.year;
}

function formatDate(date: Temporal.PlainDate): string {
  return date.toLocaleString("en-US", { month: "short", day: "numeric" });
}

export default function HomePage() {
  usePageTitle(() => "Home");
  const eventsByWeek = createMemo(async () => {
    return groupEventsByWeek(await getEventSchedule());
  });

  return (
    <div>
      <h1>Event Schedule</h1>
      <ol>
        <For each={eventsByWeek()}>
          {(week) => (
            <li>
              <p>
                {formatDate(week.startDate)} - {formatDate(week.endDate)}
                <Show when={includesNewYear(week)}>
                  <span class={surprise}>Happy New Year! 🥳</span>
                </Show>
              </p>
              <ol>
                <For each={week.events} fallback={<li>No events scheduled this week.</li>}>
                  {(event) => (
                    <li>
                      <a href={paths.events(event.id)()}>
                        {getEventTypeDisplay(event.type).name}: {event.name}
                      </a>
                    </li>
                  )}
                </For>
              </ol>
            </li>
          )}
        </For>
      </ol>
      <ul>
        <li>
          <a href={paths.events.new()}>New</a>
        </li>
        <li>
          <a href={paths.events.manage()}>Manage</a>
        </li>
      </ul>
    </div>
  );
}
