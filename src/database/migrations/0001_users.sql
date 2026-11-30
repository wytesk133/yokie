-- Migration number: 0001
-- Manually added NOT NULL after blob PRIMARY KEY

CREATE TABLE `users` (
	`uuid` blob PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`is_admin` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER)) NOT NULL,
	`updated_at` integer NOT NULL
);

CREATE TABLE `user_credentials` (
	`user_id` blob NOT NULL,
	`credential_id` blob NOT NULL,
	`type` text NOT NULL,
	`payload` blob NOT NULL,
	`created_at` integer DEFAULT (CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER)) NOT NULL,
	CONSTRAINT `user_credentials_pk` PRIMARY KEY(`user_id`, `credential_id`),
	CONSTRAINT `fk_user_credentials_user_id_users_uuid_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`uuid`) ON DELETE CASCADE
);

CREATE TABLE `user_auth_challenges` (
	`challenge` blob PRIMARY KEY NOT NULL,
	`user_id` blob,
	`created_at` integer DEFAULT (CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER)) NOT NULL,
	CONSTRAINT `fk_user_auth_challenges_user_id_users_uuid_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`uuid`) ON DELETE CASCADE
);
