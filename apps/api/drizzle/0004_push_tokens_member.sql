PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_push_tokens` (
	`token` text PRIMARY KEY NOT NULL,
	`member_id` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_push_tokens`("token", "member_id", "created_at") SELECT "token", "member_id", "created_at" FROM `push_tokens`;--> statement-breakpoint
DROP TABLE `push_tokens`;--> statement-breakpoint
ALTER TABLE `__new_push_tokens` RENAME TO `push_tokens`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `push_tokens_member` ON `push_tokens` (`member_id`);