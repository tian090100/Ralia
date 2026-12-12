CREATE TABLE `booking_bills` (
	`booking` text PRIMARY KEY NOT NULL,
	`venue` text NOT NULL,
	`state` text DEFAULT 'OPEN' NOT NULL,
	`version` integer DEFAULT 0 NOT NULL,
	`actor` text DEFAULT 'legacy' NOT NULL,
	`reason` text DEFAULT '' NOT NULL,
	FOREIGN KEY (`booking`) REFERENCES `bookings`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`venue`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `booking_items` (
	`id` text PRIMARY KEY NOT NULL,
	`booking` text NOT NULL,
	`venue` text NOT NULL,
	`name` text NOT NULL,
	`quantity` integer NOT NULL,
	`price` integer NOT NULL,
	`status` text DEFAULT 'ACTIVE' NOT NULL,
	`actor` text NOT NULL,
	`reason` text DEFAULT '' NOT NULL,
	`created` text NOT NULL,
	FOREIGN KEY (`booking`) REFERENCES `bookings`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`venue`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `booking_items_booking` ON `booking_items` (`booking`,`venue`);--> statement-breakpoint
ALTER TABLE `payments` ADD `purpose` text DEFAULT 'PAYMENT' NOT NULL;--> statement-breakpoint
INSERT INTO booking_bills(booking,venue) SELECT id,venue FROM bookings;
--> statement-breakpoint
CREATE TRIGGER bill_create AFTER INSERT ON bookings BEGIN
 INSERT INTO booking_bills(booking,venue) VALUES(NEW.id,NEW.venue);
END;
--> statement-breakpoint
CREATE VIEW booking_balances AS SELECT b.id AS booking,b.venue,b.total AS court_total,
 COALESCE((SELECT SUM(i.quantity*i.price) FROM booking_items i WHERE i.booking=b.id AND i.venue=b.venue AND i.status='ACTIVE'),0) AS extras,
 b.total+COALESCE((SELECT SUM(i.quantity*i.price) FROM booking_items i WHERE i.booking=b.id AND i.venue=b.venue AND i.status='ACTIVE'),0) AS total,
 COALESCE((SELECT SUM(CASE WHEN p.kind='PAYMENT' THEN p.amount ELSE -p.amount END) FROM payments p WHERE p.booking=b.id AND p.venue=b.venue),0) AS paid,
 bb.state,bb.version FROM bookings b JOIN booking_bills bb ON bb.booking=b.id AND bb.venue=b.venue;
--> statement-breakpoint
CREATE TRIGGER bill_validate BEFORE UPDATE ON booking_bills BEGIN
 SELECT CASE WHEN NEW.booking!=OLD.booking OR NEW.venue!=OLD.venue OR NEW.state NOT IN ('OPEN','CLOSED') OR NEW.version!=OLD.version+1 THEN RAISE(ABORT,'BILL_CONFLICT') END;
 SELECT CASE WHEN NEW.state='CLOSED' AND OLD.state='OPEN' AND NOT EXISTS(SELECT 1 FROM booking_balances t JOIN bookings b ON b.id=t.booking WHERE t.booking=NEW.booking AND b.status='COMPLETED' AND t.paid=t.total) THEN RAISE(ABORT,'BILL_UNSETTLED') END;
 SELECT CASE WHEN NEW.state='OPEN' AND OLD.state='CLOSED' AND length(trim(NEW.reason))<3 THEN RAISE(ABORT,'BILL_REASON') END;
END;
--> statement-breakpoint
CREATE TRIGGER bill_state_audit AFTER UPDATE OF state ON booking_bills WHEN OLD.state!=NEW.state BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.booking,CASE WHEN NEW.state='CLOSED' THEN 'BILL_CLOSED' ELSE 'BILL_REOPENED' END,json_object('actor',NEW.actor,'reason',NEW.reason),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
--> statement-breakpoint
CREATE TRIGGER item_validate BEFORE INSERT ON booking_items BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM bookings b JOIN booking_bills bb ON bb.booking=b.id WHERE b.id=NEW.booking AND b.venue=NEW.venue AND b.status!='CANCELLED' AND bb.state='OPEN') THEN RAISE(ABORT,'BILL_LOCKED') END;
 SELECT CASE WHEN length(trim(NEW.name))<1 OR length(NEW.name)>100 OR typeof(NEW.quantity)!='integer' OR NEW.quantity<1 OR NEW.quantity>1000 OR typeof(NEW.price)!='integer' OR NEW.price<1 OR NEW.price>100000000 OR NEW.quantity*NEW.price>100000000 OR NEW.status!='ACTIVE' THEN RAISE(ABORT,'BILL_ITEM_INVALID') END;
END;
--> statement-breakpoint
CREATE TRIGGER item_void_validate BEFORE UPDATE ON booking_items BEGIN
 SELECT CASE WHEN NEW.id!=OLD.id OR NEW.booking!=OLD.booking OR NEW.venue!=OLD.venue OR NEW.name!=OLD.name OR NEW.quantity!=OLD.quantity OR NEW.price!=OLD.price OR NEW.created!=OLD.created OR OLD.status!='ACTIVE' OR NEW.status!='VOID' OR length(trim(NEW.reason))<3 THEN RAISE(ABORT,'BILL_ITEM_INVALID') END;
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM booking_bills WHERE booking=OLD.booking AND state='OPEN') THEN RAISE(ABORT,'BILL_LOCKED') END;
 SELECT CASE WHEN (SELECT paid>total-OLD.quantity*OLD.price FROM booking_balances WHERE booking=OLD.booking) THEN RAISE(ABORT,'BILL_REFUND_FIRST') END;
END;
--> statement-breakpoint
CREATE TRIGGER item_no_delete BEFORE DELETE ON booking_items BEGIN SELECT RAISE(ABORT,'BILL_IMMUTABLE'); END;
--> statement-breakpoint
CREATE TRIGGER item_added AFTER INSERT ON booking_items BEGIN
 UPDATE booking_bills SET version=version+1 WHERE booking=NEW.booking;
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.booking,'BILL_ITEM_ADDED',json_object('actor',NEW.actor,'name',NEW.name,'quantity',NEW.quantity,'price',NEW.price,'amount',NEW.quantity*NEW.price),NEW.created);
END;
--> statement-breakpoint
CREATE TRIGGER item_voided AFTER UPDATE ON booking_items BEGIN
 UPDATE booking_bills SET version=version+1 WHERE booking=NEW.booking;
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.booking,'BILL_ITEM_VOIDED',json_object('actor',NEW.actor,'name',NEW.name,'amount',NEW.quantity*NEW.price,'reason',NEW.reason),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
--> statement-breakpoint
DROP TRIGGER payment_validate;
--> statement-breakpoint
CREATE TRIGGER payment_validate BEFORE INSERT ON payments BEGIN
 SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM bookings b WHERE b.id=NEW.booking AND b.venue=NEW.venue AND (NEW.kind='REFUND' OR b.status!='CANCELLED')) THEN RAISE(ABORT,'INVALID_BOOKING') END;
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM booking_bills WHERE booking=NEW.booking AND venue=NEW.venue AND state='OPEN') THEN RAISE(ABORT,'BILL_LOCKED') END;
 SELECT CASE WHEN typeof(NEW.amount)!='integer' OR NEW.amount<=0 OR NEW.kind NOT IN ('PAYMENT','REFUND') OR NEW.purpose NOT IN ('DP','PAYMENT','SETTLEMENT') OR (NEW.kind='REFUND' AND NEW.purpose!='PAYMENT') OR (NEW.kind='PAYMENT' AND NEW.amount>(SELECT total-paid FROM booking_balances WHERE booking=NEW.booking)) OR (NEW.kind='REFUND' AND NEW.amount>(SELECT paid FROM booking_balances WHERE booking=NEW.booking)) THEN RAISE(ABORT,'PAYMENT_LIMIT') END;
 SELECT CASE WHEN NEW.purpose='SETTLEMENT' AND NEW.amount!=(SELECT total-paid FROM booking_balances WHERE booking=NEW.booking) THEN RAISE(ABORT,'BILL_CONFLICT') END;
END;
--> statement-breakpoint
CREATE TRIGGER payment_bill_version AFTER INSERT ON payments BEGIN UPDATE booking_bills SET version=version+1 WHERE booking=NEW.booking; END;
--> statement-breakpoint
CREATE TRIGGER payment_no_update BEFORE UPDATE ON payments BEGIN SELECT RAISE(ABORT,'BILL_IMMUTABLE'); END;
--> statement-breakpoint
CREATE TRIGGER payment_no_delete BEFORE DELETE ON payments BEGIN SELECT RAISE(ABORT,'BILL_IMMUTABLE'); END;
--> statement-breakpoint
DROP TRIGGER audit_payment;
--> statement-breakpoint
CREATE TRIGGER audit_payment AFTER INSERT ON payments BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,NEW.kind,json_object('actor',NEW.actor,'booking',NEW.booking,'amount',NEW.amount,'method',NEW.method,'purpose',NEW.purpose,'note',NEW.note),NEW.created);
END;
--> statement-breakpoint
CREATE TRIGGER cancel_with_items BEFORE UPDATE OF status ON bookings WHEN NEW.status='CANCELLED' AND OLD.status!='CANCELLED' AND EXISTS(SELECT 1 FROM booking_items WHERE booking=OLD.id AND status='ACTIVE') BEGIN SELECT RAISE(ABORT,'BILL_ITEMS_PENDING'); END;
