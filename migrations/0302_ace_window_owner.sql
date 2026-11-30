-- Ace Window And Solar Cleaning (installer profile "ace-window-and-solar-cleaning"): assign the profile to its owner, Morgan Johnson, acewindowandsolar@gmail.com (owner request, 2026-11-30).
-- With no owner on file, Admin > Installers > "Edit as owner" had nobody to act as and failed. The profile's contact email is already this address. The manage page /installer/ace-window-and-solar-cleaning/manage then opens for the signed-in account with this email.
-- Guarded: only while nobody owns the profile yet, so it never replaces a claim made in the meantime.
UPDATE installers SET owner_email = 'acewindowandsolar@gmail.com' WHERE id = 'b4cbfbb427be445b' AND slug = 'ace-window-and-solar-cleaning' AND owner_email = '';
