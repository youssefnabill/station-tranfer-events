CREATE TABLE `transfer_events` (
	`event_id` text PRIMARY KEY NOT NULL,
	`station_id` text NOT NULL,
	`amount` real NOT NULL,
	`status` text NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL
);
