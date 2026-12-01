-- Migration number: 0002
-- Manually added ORDER BY in users table re-creation
-- Backing up user_credentials and restoring it later because of ON DELETE CASCADE

CREATE TABLE `__new_user_auth_challenges` (
	`challenge` blob PRIMARY KEY,
	`user_uuid` blob,
	`created_at` integer DEFAULT (CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER)) NOT NULL
);

INSERT INTO `__new_user_auth_challenges`(`challenge`, `user_uuid`, `created_at`) SELECT `challenge`, `user_id`, `created_at` FROM `user_auth_challenges`;

DROP TABLE `user_auth_challenges`;

ALTER TABLE `__new_user_auth_challenges` RENAME TO `user_auth_challenges`;

CREATE TABLE user_credentials_backup AS SELECT * FROM user_credentials;

CREATE TABLE `users_new` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`uuid` blob NOT NULL UNIQUE,
	`name` text NOT NULL,
	`is_admin` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER)) NOT NULL,
	`updated_at` integer NOT NULL
);

INSERT INTO `users_new`(`uuid`, `name`, `is_admin`, `created_at`, `updated_at`)
    SELECT `uuid`, `name`, `is_admin`, `created_at`, `updated_at` FROM `users` ORDER BY `created_at` ASC;

DROP TABLE `users`;

ALTER TABLE `users_new` RENAME TO `users`;

INSERT INTO user_credentials SELECT * FROM user_credentials_backup;
DROP TABLE user_credentials_backup;
