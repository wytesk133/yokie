-- Migration number: 0002

CREATE TABLE `events` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`organizer_id` integer NOT NULL,
	`start_time` integer NOT NULL,
	`end_time` integer NOT NULL,
	`location` text NOT NULL,
	`link` text NOT NULL,
	`price` integer NOT NULL,
	`capacity` integer NOT NULL,
	`description` text NOT NULL,
	`is_canceled` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER)) NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_events_organizer_id_users_id_fk` FOREIGN KEY (`organizer_id`) REFERENCES `users`(`id`)
);

CREATE TABLE `event_attendance` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`event_id` integer NOT NULL,
	`user_id` integer NOT NULL,
	`is_booked` integer NOT NULL,
	`is_paid` integer NOT NULL,
	`created_at` integer DEFAULT (CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER)) NOT NULL,
	CONSTRAINT `fk_event_attendance_event_id_events_id_fk` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`),
	CONSTRAINT `fk_event_attendance_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
);
