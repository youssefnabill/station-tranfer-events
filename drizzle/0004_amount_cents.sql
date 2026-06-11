ALTER TABLE `transfer_events` RENAME TO `transfer_events_old`;--> statement-breakpoint
CREATE TABLE `transfer_events` (
	`event_id` text PRIMARY KEY NOT NULL,
	`station_id` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`status` text NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL
);--> statement-breakpoint
INSERT INTO `transfer_events` (`event_id`, `station_id`, `amount_cents`, `status`, `created_at`)
SELECT `event_id`, `station_id`, CAST(ROUND(`amount` * 100) AS INTEGER), `status`, `created_at`
FROM `transfer_events_old`;--> statement-breakpoint
DROP TABLE `transfer_events_old`;--> statement-breakpoint
CREATE INDEX `transfer_events_station_id_status_idx` ON `transfer_events` (`station_id`,`status`);
