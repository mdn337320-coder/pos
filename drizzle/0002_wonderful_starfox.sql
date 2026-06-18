ALTER TABLE `workers` ADD `email` varchar(320) NOT NULL;--> statement-breakpoint
ALTER TABLE `workers` ADD `role` enum('admin','manager','cashier','stock_manager') DEFAULT 'cashier' NOT NULL;--> statement-breakpoint
ALTER TABLE `workers` ADD `isActive` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `workers` ADD CONSTRAINT `workers_email_unique` UNIQUE(`email`);