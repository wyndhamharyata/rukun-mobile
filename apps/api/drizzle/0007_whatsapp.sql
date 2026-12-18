CREATE TABLE `wa_messages` (
	`id` text PRIMARY KEY NOT NULL,
	`phone` text NOT NULL,
	`direction` text NOT NULL,
	`kind` text NOT NULL,
	`body` text NOT NULL,
	`task_id` text,
	`status` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `wa_messages_phone_created` ON `wa_messages` (`phone`,`created_at`);--> statement-breakpoint
CREATE TABLE `wa_numbers` (
	`phone` text PRIMARY KEY NOT NULL,
	`opted_in_at` integer,
	`unreachable` integer DEFAULT false NOT NULL
);
