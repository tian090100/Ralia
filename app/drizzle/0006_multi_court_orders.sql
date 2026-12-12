CREATE TABLE `booking_orders` (
	`id` text PRIMARY KEY NOT NULL,
	`venue` text NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`slot_count` integer DEFAULT 1 NOT NULL,
	`payload` text DEFAULT '' NOT NULL,
	`created` text NOT NULL,
	`actor` text NOT NULL,
	FOREIGN KEY (`venue`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
ALTER TABLE `bookings` ADD `order_id` text DEFAULT '' NOT NULL;--> statement-breakpoint
CREATE INDEX `bookings_order` ON `bookings` (`order_id`,`venue`);--> statement-breakpoint
DROP TRIGGER audit_booking_update;
--> statement-breakpoint
INSERT INTO booking_orders(id,venue,name,phone,created,actor) SELECT id,venue,name,phone,created,actor FROM bookings;
--> statement-breakpoint
UPDATE bookings SET order_id=id;
--> statement-breakpoint
CREATE TRIGGER audit_booking_update AFTER UPDATE OF day,start,end,status ON bookings BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,'BOOKING_UPDATED',json_object('actor',NEW.actor,'court',NEW.court,'order',NEW.order_id,'old_day',OLD.day,'new_day',NEW.day,'old_start',OLD.start,'new_start',NEW.start,'old_end',OLD.end,'new_end',NEW.end,'old_status',OLD.status,'new_status',NEW.status,'reason',NEW.reason),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
--> statement-breakpoint
DROP TRIGGER bill_create;
--> statement-breakpoint
CREATE TRIGGER bill_create AFTER INSERT ON bookings BEGIN
 INSERT INTO booking_orders(id,venue,name,phone,created,actor) SELECT NEW.id,NEW.venue,NEW.name,NEW.phone,NEW.created,NEW.actor WHERE NEW.order_id='';
 UPDATE bookings SET order_id=NEW.id WHERE id=NEW.id AND order_id='';
 INSERT INTO booking_bills(booking,venue) SELECT NEW.id,NEW.venue WHERE NEW.order_id='' OR NEW.order_id=NEW.id;
END;
--> statement-breakpoint
CREATE TRIGGER booking_order_validate BEFORE INSERT ON bookings WHEN NEW.order_id!='' BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM booking_orders o WHERE o.id=NEW.order_id AND o.venue=NEW.venue AND o.name=NEW.name AND o.phone=NEW.phone AND (SELECT COUNT(*) FROM bookings WHERE order_id=o.id)<o.slot_count) THEN RAISE(ABORT,'INVALID_ORDER') END;
 SELECT CASE WHEN NEW.id!=NEW.order_id AND NOT EXISTS(SELECT 1 FROM booking_bills WHERE booking=NEW.order_id AND venue=NEW.venue AND state='OPEN') THEN RAISE(ABORT,'INVALID_ORDER') END;
END;
--> statement-breakpoint
CREATE TRIGGER booking_order_immutable BEFORE UPDATE OF order_id ON bookings WHEN OLD.order_id!='' AND NEW.order_id!=OLD.order_id BEGIN SELECT RAISE(ABORT,'INVALID_ORDER'); END;
--> statement-breakpoint
DROP VIEW booking_balances;
--> statement-breakpoint
CREATE VIEW booking_balances AS SELECT o.id AS booking,o.venue,
 CASE WHEN EXISTS(SELECT 1 FROM bookings WHERE order_id=o.id AND status!='CANCELLED') THEN (SELECT SUM(total) FROM bookings WHERE order_id=o.id AND status!='CANCELLED') ELSE (SELECT SUM(total) FROM bookings WHERE order_id=o.id) END AS court_total,
 COALESCE((SELECT SUM(quantity*price) FROM booking_items WHERE booking=o.id AND status='ACTIVE'),0) AS extras,
 (CASE WHEN EXISTS(SELECT 1 FROM bookings WHERE order_id=o.id AND status!='CANCELLED') THEN (SELECT SUM(total) FROM bookings WHERE order_id=o.id AND status!='CANCELLED') ELSE (SELECT SUM(total) FROM bookings WHERE order_id=o.id) END)+COALESCE((SELECT SUM(quantity*price) FROM booking_items WHERE booking=o.id AND status='ACTIVE'),0) AS total,
 COALESCE((SELECT SUM(CASE WHEN kind='PAYMENT' THEN amount ELSE -amount END) FROM payments WHERE booking=o.id),0) AS paid,
 bb.state,bb.version,o.slot_count,
 CASE WHEN EXISTS(SELECT 1 FROM bookings WHERE order_id=o.id AND status='CONFIRMED') THEN 'CONFIRMED' WHEN EXISTS(SELECT 1 FROM bookings WHERE order_id=o.id AND status='COMPLETED') THEN 'COMPLETED' ELSE 'CANCELLED' END AS order_status
 FROM booking_orders o JOIN booking_bills bb ON bb.booking=o.id AND bb.venue=o.venue;
--> statement-breakpoint
DROP TRIGGER bill_validate;
--> statement-breakpoint
CREATE TRIGGER bill_validate BEFORE UPDATE ON booking_bills BEGIN
 SELECT CASE WHEN NEW.booking!=OLD.booking OR NEW.venue!=OLD.venue OR NEW.state NOT IN ('OPEN','CLOSED') OR NEW.version!=OLD.version+1 THEN RAISE(ABORT,'BILL_CONFLICT') END;
 SELECT CASE WHEN NEW.state='CLOSED' AND OLD.state='OPEN' AND NOT EXISTS(SELECT 1 FROM booking_balances WHERE booking=NEW.booking AND order_status='COMPLETED' AND paid=total) THEN RAISE(ABORT,'BILL_UNSETTLED') END;
 SELECT CASE WHEN NEW.state='OPEN' AND OLD.state='CLOSED' AND length(trim(NEW.reason))<3 THEN RAISE(ABORT,'BILL_REASON') END;
END;
--> statement-breakpoint
DROP TRIGGER item_validate;
--> statement-breakpoint
CREATE TRIGGER item_validate BEFORE INSERT ON booking_items BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM booking_balances WHERE booking=NEW.booking AND venue=NEW.venue AND order_status!='CANCELLED' AND state='OPEN') THEN RAISE(ABORT,'BILL_LOCKED') END;
 SELECT CASE WHEN length(trim(NEW.name))<1 OR length(NEW.name)>100 OR typeof(NEW.quantity)!='integer' OR NEW.quantity<1 OR NEW.quantity>1000 OR typeof(NEW.price)!='integer' OR NEW.price<1 OR NEW.price>100000000 OR NEW.quantity*NEW.price>100000000 OR NEW.status!='ACTIVE' THEN RAISE(ABORT,'BILL_ITEM_INVALID') END;
END;
--> statement-breakpoint
DROP TRIGGER payment_validate;
--> statement-breakpoint
CREATE TRIGGER payment_validate BEFORE INSERT ON payments BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM booking_balances WHERE booking=NEW.booking AND venue=NEW.venue AND (NEW.kind='REFUND' OR order_status!='CANCELLED')) THEN RAISE(ABORT,'INVALID_BOOKING') END;
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM booking_bills WHERE booking=NEW.booking AND venue=NEW.venue AND state='OPEN') THEN RAISE(ABORT,'BILL_LOCKED') END;
 SELECT CASE WHEN typeof(NEW.amount)!='integer' OR NEW.amount<=0 OR NEW.kind NOT IN ('PAYMENT','REFUND') OR NEW.purpose NOT IN ('DP','PAYMENT','SETTLEMENT') OR (NEW.kind='REFUND' AND NEW.purpose!='PAYMENT') OR (NEW.kind='PAYMENT' AND NEW.amount>(SELECT total-paid FROM booking_balances WHERE booking=NEW.booking)) OR (NEW.kind='REFUND' AND NEW.amount>(SELECT paid FROM booking_balances WHERE booking=NEW.booking)) THEN RAISE(ABORT,'PAYMENT_LIMIT') END;
 SELECT CASE WHEN NEW.purpose='SETTLEMENT' AND NEW.amount!=(SELECT total-paid FROM booking_balances WHERE booking=NEW.booking) THEN RAISE(ABORT,'BILL_CONFLICT') END;
END;
--> statement-breakpoint
DROP TRIGGER cancel_with_items;
--> statement-breakpoint
CREATE TRIGGER cancel_with_items BEFORE UPDATE OF status ON bookings WHEN NEW.status='CANCELLED' AND OLD.status!='CANCELLED' BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM booking_bills WHERE booking=OLD.order_id AND state='CLOSED') THEN RAISE(ABORT,'BILL_LOCKED') END;
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM bookings WHERE order_id=OLD.order_id AND id!=OLD.id AND status!='CANCELLED') AND EXISTS(SELECT 1 FROM booking_items WHERE booking=OLD.order_id AND status='ACTIVE') THEN RAISE(ABORT,'BILL_ITEMS_PENDING') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM bookings WHERE order_id=OLD.order_id AND id!=OLD.id AND status!='CANCELLED') AND (SELECT paid>total-OLD.total FROM booking_balances WHERE booking=OLD.order_id) THEN RAISE(ABORT,'BILL_REFUND_FIRST') END;
END;
--> statement-breakpoint
CREATE TRIGGER booking_order_changed AFTER UPDATE OF day,start,end,status ON bookings WHEN NEW.day!=OLD.day OR NEW.start!=OLD.start OR NEW.end!=OLD.end OR NEW.status!=OLD.status BEGIN
 UPDATE booking_bills SET version=version+1 WHERE booking=NEW.order_id;
END;
