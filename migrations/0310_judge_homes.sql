-- Organizer-chosen homes for a judge. A judge with no rows here sees every entry (as before); a judge with rows sees, routes to and scores only those homes.
CREATE TABLE IF NOT EXISTS judge_homes (
  contest_id  TEXT NOT NULL,
  judge_id    TEXT NOT NULL,
  post_id     TEXT NOT NULL,
  PRIMARY KEY (contest_id, judge_id, post_id)
);
CREATE INDEX IF NOT EXISTS judge_homes_post ON judge_homes(post_id);
