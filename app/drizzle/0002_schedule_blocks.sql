CREATE TABLE `schedule_blocks` (
	`id` text PRIMARY KEY NOT NULL,
	`venue` text NOT NULL,
	`court` text NOT NULL,
	`day` text NOT NULL,
	`start` integer NOT NULL,
	`end` integer NOT NULL,
	`reason` text NOT NULL,
	`status` text NOT NULL,
	`release_reason` text NOT NULL,
	`created` text NOT NULL,
	FOREIGN KEY (`venue`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`court`) REFERENCES `courts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `blocks_conflicts` ON `schedule_blocks` (`court`,`day`,`start`,`end`);--> statement-breakpoint
CREATE INDEX `blocks_venue_day` ON `schedule_blocks` (`venue`,`day`);--> statement-breakpoint
CREATE TRIGGER block_validate BEFORE INSERT ON schedule_blocks BEGIN
 SELECT CASE WHEN NEW.status!='ACTIVE' OR NEW.start<0 OR NEW.end>1440 OR NEW.end<=NEW.start OR length(trim(NEW.reason))<3 OR NOT EXISTS(SELECT 1 FROM courts WHERE id=NEW.court AND venue=NEW.venue) THEN RAISE(ABORT,'INVALID_BLOCK') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM bookings WHERE court=NEW.court AND day=NEW.day AND status!='CANCELLED' AND start<NEW.end AND end>NEW.start) OR EXISTS(SELECT 1 FROM schedule_blocks WHERE court=NEW.court AND day=NEW.day AND status='ACTIVE' AND start<NEW.end AND end>NEW.start) THEN RAISE(ABORT,'SLOT_CONFLICT') END;
END;
--> statement-breakpoint
CREATE TRIGGER block_immutable BEFORE UPDATE ON schedule_blocks WHEN NEW.id!=OLD.id OR NEW.venue!=OLD.venue OR NEW.court!=OLD.court OR NEW.day!=OLD.day OR NEW.start!=OLD.start OR NEW.end!=OLD.end OR NEW.reason!=OLD.reason OR NEW.created!=OLD.created OR OLD.status!='ACTIVE' OR NEW.status!='RELEASED' OR length(trim(NEW.release_reason))<3 BEGIN
 SELECT RAISE(ABORT,'INVALID_BLOCK');
END;
--> statement-breakpoint
CREATE TRIGGER booking_block_insert BEFORE INSERT ON bookings WHEN NEW.status!='CANCELLED' BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM schedule_blocks WHERE court=NEW.court AND day=NEW.day AND status='ACTIVE' AND start<NEW.end AND end>NEW.start) THEN RAISE(ABORT,'BLOCK_CONFLICT') END;
END;
--> statement-breakpoint
CREATE TRIGGER booking_block_update BEFORE UPDATE OF court,day,start,end,status ON bookings WHEN NEW.status!='CANCELLED' BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM schedule_blocks WHERE court=NEW.court AND day=NEW.day AND status='ACTIVE' AND start<NEW.end AND end>NEW.start) THEN RAISE(ABORT,'BLOCK_CONFLICT') END;
END;
--> statement-breakpoint
CREATE TRIGGER audit_block_create AFTER INSERT ON schedule_blocks BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,'BLOCK_CREATED',json_object('court',NEW.court,'day',NEW.day,'start',NEW.start,'end',NEW.end,'reason',NEW.reason),NEW.created);
END;
--> statement-breakpoint
CREATE TRIGGER audit_block_release AFTER UPDATE ON schedule_blocks BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,'BLOCK_RELEASED',json_object('reason',NEW.release_reason),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
