CREATE TABLE `plugin_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`venue` text NOT NULL,
	`code` text NOT NULL,
	`note` text NOT NULL,
	`actor` text NOT NULL,
	`updated` text NOT NULL,
	FOREIGN KEY (`venue`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `plugin_settings_venue_code` ON `plugin_settings` (`venue`,`code`);--> statement-breakpoint
CREATE TABLE `subscription_operations` (
	`id` text PRIMARY KEY NOT NULL,
	`venue` text NOT NULL,
	`code` text NOT NULL,
	`payload` text NOT NULL,
	`created` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `plugin_subscriptions` (
	`id` text PRIMARY KEY NOT NULL,
	`venue` text NOT NULL,
	`code` text NOT NULL,
	`starts` text NOT NULL,
	`ends` text NOT NULL,
	`version` integer NOT NULL,
	`actor` text NOT NULL,
	`reason` text NOT NULL,
	FOREIGN KEY (`venue`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `subscription_venue_code` ON `plugin_subscriptions` (`venue`,`code`);--> statement-breakpoint
ALTER TABLE `auth_memberships` ADD `email` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `auth_memberships` ADD `actor` text DEFAULT 'operator' NOT NULL;--> statement-breakpoint
ALTER TABLE `bookings` ADD `actor` text DEFAULT 'legacy' NOT NULL;--> statement-breakpoint
ALTER TABLE `payments` ADD `actor` text DEFAULT 'legacy' NOT NULL;--> statement-breakpoint
CREATE TRIGGER booking_status_insert BEFORE INSERT ON bookings WHEN NEW.status!='CONFIRMED' BEGIN SELECT RAISE(ABORT,'INVALID_STATUS'); END;
--> statement-breakpoint
CREATE TRIGGER booking_status_update BEFORE UPDATE ON bookings BEGIN
 SELECT CASE WHEN NEW.status NOT IN ('CONFIRMED','COMPLETED','CANCELLED') OR (OLD.status!='CONFIRMED' AND (NEW.status!=OLD.status OR NEW.day!=OLD.day OR NEW.start!=OLD.start OR NEW.end!=OLD.end)) OR (NEW.status='COMPLETED' AND OLD.status!='COMPLETED' AND julianday(NEW.ends_at)>julianday('now')) THEN RAISE(ABORT,'INVALID_STATUS') END;
END;
--> statement-breakpoint
DROP TRIGGER audit_booking_create;
--> statement-breakpoint
CREATE TRIGGER audit_booking_create AFTER INSERT ON bookings BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,'BOOKING_CREATED',json_object('actor',NEW.actor,'court',NEW.court,'day',NEW.day,'start',NEW.start,'end',NEW.end,'total',NEW.total),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
--> statement-breakpoint
DROP TRIGGER audit_booking_update;
--> statement-breakpoint
CREATE TRIGGER audit_booking_update AFTER UPDATE ON bookings BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,'BOOKING_UPDATED',json_object('actor',NEW.actor,'old_day',OLD.day,'new_day',NEW.day,'old_start',OLD.start,'new_start',NEW.start,'old_end',OLD.end,'new_end',NEW.end,'old_status',OLD.status,'new_status',NEW.status,'reason',NEW.reason),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
--> statement-breakpoint
DROP TRIGGER audit_payment;
--> statement-breakpoint
CREATE TRIGGER audit_payment AFTER INSERT ON payments BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,NEW.kind,json_object('actor',NEW.actor,'booking',NEW.booking,'amount',NEW.amount,'method',NEW.method,'note',NEW.note),NEW.created);
END;
--> statement-breakpoint
CREATE TRIGGER membership_validate_insert BEFORE INSERT ON auth_memberships WHEN NEW.role NOT IN ('OWNER','STAFF') OR NEW.active NOT IN (0,1) BEGIN SELECT RAISE(ABORT,'INVALID_ROLE'); END;
--> statement-breakpoint
CREATE TRIGGER membership_validate_update BEFORE UPDATE ON auth_memberships WHEN NEW.role NOT IN ('OWNER','STAFF') OR NEW.active NOT IN (0,1) OR NEW.user_id!=OLD.user_id OR NEW.venue!=OLD.venue BEGIN SELECT RAISE(ABORT,'INVALID_ROLE'); END;
--> statement-breakpoint
CREATE TRIGGER audit_membership_insert AFTER INSERT ON auth_memberships BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.user_id,'ACCOUNT_CREATED',json_object('role',NEW.role,'actor',NEW.actor),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
--> statement-breakpoint
CREATE TRIGGER audit_membership_update AFTER UPDATE ON auth_memberships BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.user_id,'ACCOUNT_UPDATED',json_object('active',NEW.active,'role',NEW.role,'actor',NEW.actor),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
--> statement-breakpoint
CREATE TRIGGER subscription_insert_validate BEFORE INSERT ON plugin_subscriptions WHEN NEW.code NOT IN ('member','online','pos','whatsapp') OR julianday(NEW.starts) IS NULL OR julianday(NEW.ends) IS NULL OR julianday(NEW.ends)<=julianday(NEW.starts) OR NEW.version!=1 BEGIN SELECT RAISE(ABORT,'INVALID_SUBSCRIPTION'); END;
--> statement-breakpoint
CREATE TRIGGER subscription_update_validate BEFORE UPDATE ON plugin_subscriptions WHEN julianday(NEW.starts) IS NULL OR julianday(NEW.ends) IS NULL OR NEW.starts!=OLD.starts OR NEW.id!=OLD.id OR NEW.venue!=OLD.venue OR NEW.code!=OLD.code OR NEW.version!=OLD.version+1 OR julianday(NEW.ends)<=julianday(NEW.starts) OR julianday(NEW.ends)<=julianday(OLD.ends) BEGIN SELECT RAISE(ABORT,'INVALID_SUBSCRIPTION'); END;
--> statement-breakpoint
CREATE TRIGGER audit_subscription_insert AFTER INSERT ON plugin_subscriptions BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,'PLUGIN_ACTIVATED',json_object('code',NEW.code,'starts',NEW.starts,'ends',NEW.ends,'actor',NEW.actor,'reason',NEW.reason),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
--> statement-breakpoint
CREATE TRIGGER audit_subscription_update AFTER UPDATE ON plugin_subscriptions BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,'PLUGIN_EXTENDED',json_object('code',NEW.code,'old_ends',OLD.ends,'ends',NEW.ends,'actor',NEW.actor,'reason',NEW.reason),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
--> statement-breakpoint
CREATE TRIGGER plugin_settings_insert_validate BEFORE INSERT ON plugin_settings BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM plugin_subscriptions WHERE venue=NEW.venue AND code=NEW.code AND julianday(starts)<=julianday('now') AND julianday(ends)>julianday('now')) THEN RAISE(ABORT,'PLUGIN_EXPIRED') END;
END;
--> statement-breakpoint
CREATE TRIGGER plugin_settings_update_validate BEFORE UPDATE ON plugin_settings BEGIN
 SELECT CASE WHEN NEW.venue!=OLD.venue OR NEW.code!=OLD.code OR NOT EXISTS(SELECT 1 FROM plugin_subscriptions WHERE venue=NEW.venue AND code=NEW.code AND julianday(starts)<=julianday('now') AND julianday(ends)>julianday('now')) THEN RAISE(ABORT,'PLUGIN_EXPIRED') END;
END;

--> statement-breakpoint
CREATE TRIGGER subscription_operation BEFORE INSERT ON subscription_operations BEGIN
 SELECT CASE WHEN COALESCE((SELECT version FROM plugin_subscriptions WHERE venue=NEW.venue AND code=NEW.code),0)!=json_extract(NEW.payload,'$.expectedVersion') THEN RAISE(ABORT,'STALE_SUBSCRIPTION') END;
END;
--> statement-breakpoint
CREATE TRIGGER subscription_operation_apply AFTER INSERT ON subscription_operations BEGIN
 UPDATE plugin_subscriptions SET starts=json_extract(NEW.payload,'$.starts'),ends=json_extract(NEW.payload,'$.ends'),version=version+1,actor=json_extract(NEW.payload,'$.actor'),reason=json_extract(NEW.payload,'$.reason') WHERE venue=NEW.venue AND code=NEW.code;
 INSERT INTO plugin_subscriptions(id,venue,code,starts,ends,version,actor,reason) SELECT NEW.venue||':'||NEW.code,NEW.venue,NEW.code,json_extract(NEW.payload,'$.starts'),json_extract(NEW.payload,'$.ends'),1,json_extract(NEW.payload,'$.actor'),json_extract(NEW.payload,'$.reason') WHERE NOT EXISTS(SELECT 1 FROM plugin_subscriptions WHERE venue=NEW.venue AND code=NEW.code);
END;
