-- validate: allow-destructive (approves the clips already waiting; no rows are removed)
-- Uploaded clips now go live without review (owner's decision, Dec 13). Approve the clips that were already waiting.
UPDATE posts SET video_ok = 1 WHERE video_file IS NOT NULL AND video_file <> '' AND video_ok = 0;
UPDATE events SET video_ok = 1 WHERE video_file IS NOT NULL AND video_file <> '' AND video_ok = 0;
