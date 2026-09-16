CREATE TABLE `studyDocuments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerOpenId` varchar(64) NOT NULL,
	`externalId` varchar(180) NOT NULL,
	`source` varchar(16) NOT NULL,
	`name` varchar(255) NOT NULL,
	`mimeType` varchar(120) NOT NULL DEFAULT 'application/pdf',
	`storageUrl` text,
	`pagesRead` int NOT NULL DEFAULT 0,
	`totalPages` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `studyDocuments_id` PRIMARY KEY(`id`),
	CONSTRAINT `studyDocuments_external_unique` UNIQUE(`ownerOpenId`,`externalId`)
);
--> statement-breakpoint
ALTER TABLE `telegramTasks` ADD `source` varchar(16) DEFAULT 'تيليجرام' NOT NULL;--> statement-breakpoint
CREATE INDEX `studyDocuments_owner_idx` ON `studyDocuments` (`ownerOpenId`);