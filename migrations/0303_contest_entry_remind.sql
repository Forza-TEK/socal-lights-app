-- Reminder to the organizer when contest entries wait for approval (functions/api/contest-remind.js, template entry_waiting_reminder).
-- entry_remind remembers the last reminder sent as "<oldest waiting entry id>:<1 or 2>" (1 = after 3 days, 2 = after 7 days), so each is sent once, and a later batch of waiting entries starts over.
-- The mail outbox forgets its dedupe keys after 3 days, so the contest row keeps the memory (the same way remind_open and remind_announce do). Add-only.
ALTER TABLE contests ADD COLUMN entry_remind TEXT NOT NULL DEFAULT '';
