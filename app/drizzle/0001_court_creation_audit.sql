-- Custom SQL migration file, put your code below! --
CREATE TRIGGER audit_court_create AFTER INSERT ON courts BEGIN
 INSERT INTO audit(venue,entity,action,detail,created) VALUES(NEW.venue,NEW.id,'COURT_CREATED',json_object('name',NEW.name,'sport',NEW.sport,'price',NEW.price,'unit',NEW.unit,'minimum',NEW.minimum,'step',NEW.step,'open',NEW.open,'close',NEW.close,'active',NEW.active),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
