CREATE TABLE `telegramTasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerOpenId` varchar(64) NOT NULL,
	`messageKey` varchar(160) NOT NULL,
	`chatId` varchar(64) NOT NULL,
	`messageId` int,
	`title` text NOT NULL,
	`priority` varchar(16) NOT NULL DEFAULT 'عادي',
	`due` varchar(120) NOT NULL DEFAULT '',
	`done` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `telegramTasks_id` PRIMARY KEY(`id`),
	CONSTRAINT `telegramTasks_messageKey_unique` UNIQUE(`messageKey`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` varchar(16) NOT NULL DEFAULT 'user';--> statement-breakpoint
CREATE INDEX `telegramTasks_owner_idx` ON `telegramTasks` (`ownerOpenId`);