CREATE TABLE `telegramAccounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerOpenId` varchar(64) NOT NULL,
	`phoneNumber` varchar(32) NOT NULL,
	`displayName` varchar(255),
	`sessionCiphertext` text NOT NULL,
	`connected` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `telegramAccounts_id` PRIMARY KEY(`id`),
	CONSTRAINT `telegramAccounts_owner_unique` UNIQUE(`ownerOpenId`)
);
--> statement-breakpoint
ALTER TABLE `telegramSources` ADD `keywords` text;--> statement-breakpoint
ALTER TABLE `telegramSources` ADD `includeFiles` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `telegramSources` ADD `includeMessages` boolean DEFAULT true NOT NULL;
