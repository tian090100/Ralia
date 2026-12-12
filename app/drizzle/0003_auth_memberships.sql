CREATE TABLE `auth_memberships` (
	`user_id` text PRIMARY KEY NOT NULL,
	`venue` text NOT NULL,
	`role` text NOT NULL,
	`active` integer NOT NULL,
	FOREIGN KEY (`venue`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `auth_memberships_venue` ON `auth_memberships` (`venue`);