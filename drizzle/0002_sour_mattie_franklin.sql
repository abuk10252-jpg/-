CREATE TABLE `telegramSources` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerOpenId` varchar(64) NOT NULL,
	`chatId` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`type` varchar(20) NOT NULL,
	`enabled` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `telegramSources_id` PRIMARY KEY(`id`),
	CONSTRAINT `telegramSources_owner_chat_unique` UNIQUE(`ownerOpenId`,`chatId`)
);
--> statement-breakpoint
CREATE INDEX `telegramSources_owner_idx` ON `telegramSources` (`ownerOpenId`);