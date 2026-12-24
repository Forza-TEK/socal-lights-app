-- Five places were filed under the wrong county (Grok's Dec 22 note on Pala; the rest found by checking every city centre against the Census county lookup).
-- Rows already stored keep their county, so move them. Guarded by city and the old county; county and updated_at only.
-- validate: allow-destructive (county only on stored events and showcase posts, guarded by city and old county; nothing is deleted)
UPDATE events SET county='Ventura', updated_at=datetime('now') WHERE city='Bell Canyon' AND county='Los Angeles';
UPDATE events SET county='San Bernardino', updated_at=datetime('now') WHERE city='Oak Glen' AND county='Riverside';
UPDATE events SET county='San Diego', updated_at=datetime('now') WHERE city='Pala' AND county='Riverside';
UPDATE events SET county='San Diego', updated_at=datetime('now') WHERE city='Rainbow' AND county='Riverside';
UPDATE events SET county='Los Angeles', updated_at=datetime('now') WHERE city='Rowland Heights' AND county='Orange';
UPDATE posts SET county='Ventura' WHERE city='Bell Canyon' AND county='Los Angeles';
UPDATE posts SET county='San Bernardino' WHERE city='Oak Glen' AND county='Riverside';
UPDATE posts SET county='San Diego' WHERE city='Pala' AND county='Riverside';
UPDATE posts SET county='San Diego' WHERE city='Rainbow' AND county='Riverside';
UPDATE posts SET county='Los Angeles' WHERE city='Rowland Heights' AND county='Orange';
