CREATE TABLE `audit` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`venue` text NOT NULL,
	`entity` text NOT NULL,
	`action` text NOT NULL,
	`detail` text NOT NULL,
	`created` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `audit_venue` ON `audit` (`venue`);--> statement-breakpoint
CREATE TABLE `bookings` (
	`id` text PRIMARY KEY NOT NULL,
	`venue` text NOT NULL,
	`court` text NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`day` text NOT NULL,
	`start` integer NOT NULL,
	`end` integer NOT NULL,
	`starts_at` text NOT NULL,
	`ends_at` text NOT NULL,
	`sport` text NOT NULL,
	`unit` integer NOT NULL,
	`rate` integer NOT NULL,
	`total` integer NOT NULL,
	`status` text NOT NULL,
	`reason` text NOT NULL,
	`created` text NOT NULL,
	FOREIGN KEY (`venue`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`court`) REFERENCES `courts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `bookings_venue_day` ON `bookings` (`venue`,`day`);--> statement-breakpoint
CREATE INDEX `bookings_conflicts` ON `bookings` (`court`,`day`,`start`,`end`);--> statement-breakpoint
CREATE TABLE `courts` (
	`id` text PRIMARY KEY NOT NULL,
	`venue` text NOT NULL,
	`name` text NOT NULL,
	`sport` text NOT NULL,
	`unit` integer NOT NULL,
	`minimum` integer NOT NULL,
	`step` integer NOT NULL,
	`price` integer NOT NULL,
	`open` integer NOT NULL,
	`close` integer NOT NULL,
	`active` integer NOT NULL,
	FOREIGN KEY (`venue`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `courts_venue` ON `courts` (`venue`);--> statement-breakpoint
CREATE TABLE `payments` (
	`id` text PRIMARY KEY NOT NULL,
	`venue` text NOT NULL,
	`booking` text NOT NULL,
	`kind` text NOT NULL,
	`amount` integer NOT NULL,
	`method` text NOT NULL,
	`note` text NOT NULL,
	`created` text NOT NULL,
	FOREIGN KEY (`venue`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`booking`) REFERENCES `bookings`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `payments_booking` ON `payments` (`booking`);--> statement-breakpoint
CREATE INDEX `payments_venue_created` ON `payments` (`venue`,`created`);--> statement-breakpoint
CREATE TABLE `plugin_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`venue` text NOT NULL,
	`code` text NOT NULL,
	`created` text NOT NULL,
	FOREIGN KEY (`venue`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `request_venue_code` ON `plugin_requests` (`venue`,`code`);--> statement-breakpoint
CREATE TABLE `venues` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`name` text NOT NULL,
	`address` text NOT NULL,
	`phone` text NOT NULL,
	`timezone` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `venues_owner_unique` ON `venues` (`owner`);--> statement-breakpoint
CREATE TRIGGER booking_validate BEFORE INSERT ON bookings BEGIN
 SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM courts c WHERE c.id=NEW.court AND c.venue=NEW.venue AND c.active=1 AND NEW.sport=c.sport AND NEW.start>=c.open AND NEW.end<=c.close AND NEW.end-NEW.start>=c.minimum AND (NEW.end-NEW.start)%c.unit=0 AND (NEW.start-c.open)%c.step=0 AND NEW.total=(NEW.end-NEW.start)/c.unit*c.price AND NEW.rate=c.price AND NEW.unit=c.unit) THEN RAISE(ABORT,'INVALID_BOOKING') END;
 SELECT CASE WHEN EXISTS (SELECT 1 FROM bookings b WHERE b.court=NEW.court AND b.day=NEW.day AND b.status!='CANCELLED' AND b.start<NEW.end AND b.end>NEW.start) THEN RAISE(ABORT,'SLOT_CONFLICT') END;
END;
--> statement-breakpoint
CREATE TRIGGER booking_move_validate BEFORE UPDATE OF day,start,end ON bookings WHEN NEW.status!='CANCELLED' BEGIN
 SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM courts c WHERE c.id=NEW.court AND c.venue=NEW.venue AND c.active=1 AND c.sport=NEW.sport AND NEW.start>=c.open AND NEW.end<=c.close AND NEW.end-NEW.start>=c.minimum AND (NEW.end-NEW.start)%c.unit=0 AND (NEW.start-c.open)%c.step=0) THEN RAISE(ABORT,'INVALID_BOOKING') END;
 SELECT CASE WHEN EXISTS (SELECT 1 FROM bookings b WHERE b.id!=NEW.id AND b.court=NEW.court AND b.day=NEW.day AND b.status!='CANCELLED' AND b.start<NEW.end AND b.end>NEW.start) THEN RAISE(ABORT,'SLOT_CONFLICT') END;
END;
--> statement-breakpoint
CREATE TRIGGER payment_validate BEFORE INSERT ON payments BEGIN
 SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM bookings b WHERE b.id=NEW.booking AND b.venue=NEW.venue AND (NEW.kind='REFUND' OR b.status!='CANCELLED')) THEN RAISE(ABORT,'INVALID_BOOKING') END;
 SELECT CASE WHEN NEW.amount<=0 OR NEW.kind NOT IN ('PAYMENT','REFUND') OR (NEW.kind='PAYMENT' AND NEW.amount+COALESCE((SELECT SUM(CASE WHEN kind='PAYMENT' THEN amount ELSE -amount END) FROM payments WHERE booking=NEW.booking),0)>(SELECT total FROM bookings WHERE id=NEW.booking)) OR (NEW.kind='REFUND' AND NEW.amount>COALESCE((SELECT SUM(CASE WHEN kind='PAYMENT' THEN amount ELSE -amount END) FROM payments WHERE booking=NEW.booking),0)) THEN RAISE(ABORT,'PAYMENT_LIMIT') END;
END;
--> statement-breakpoint
CREATE TRIGGER audit_booking_create AFTER INSERT ON bookings BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,'BOOKING_CREATED',json_object('court',NEW.court,'day',NEW.day,'start',NEW.start,'end',NEW.end,'total',NEW.total),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
--> statement-breakpoint
CREATE TRIGGER audit_booking_update AFTER UPDATE ON bookings BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,'BOOKING_UPDATED',json_object('old_day',OLD.day,'new_day',NEW.day,'old_start',OLD.start,'new_start',NEW.start,'old_status',OLD.status,'new_status',NEW.status,'reason',NEW.reason),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
--> statement-breakpoint
CREATE TRIGGER audit_payment AFTER INSERT ON payments BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,NEW.kind,json_object('booking',NEW.booking,'amount',NEW.amount,'method',NEW.method),NEW.created);
END;
--> statement-breakpoint
CREATE TRIGGER audit_court AFTER UPDATE ON courts BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,'COURT_UPDATED',json_object('old_price',OLD.price,'new_price',NEW.price,'old_unit',OLD.unit,'new_unit',NEW.unit,'active',NEW.active),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
--> statement-breakpoint
CREATE TRIGGER audit_profile AFTER UPDATE ON venues BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.id,NEW.id,'PROFILE_UPDATED','{}',strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
--> statement-breakpoint
CREATE TRIGGER audit_plugin AFTER INSERT ON plugin_requests BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,'PLUGIN_REQUESTED',json_object('code',NEW.code),NEW.created);
END;
