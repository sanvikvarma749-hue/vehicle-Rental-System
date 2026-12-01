DriveMate updated frontend project
==================================

Files
-----
index.html  - page structure and dialogs
style.css   - responsive original DriveMate styling
script.js   - vehicle search, demo accounts, saved rides and bookings

Run locally in VS Code
----------------------
1. Open this folder in VS Code.
2. Install/use the Live Server extension (or use another localhost server).
3. Right-click index.html and choose "Open with Live Server".
4. Register a demo account, save a vehicle, and confirm a booking.

Important technical note
------------------------
This version is a static frontend suitable for a GitHub Pages demo. It stores
accounts, saved vehicles, the current session and bookings in localStorage on
the same browser and device. Passwords are PBKDF2-hashed in the browser, but
this is NOT real server-side authentication. A user can still inspect or edit
browser storage, and data does not sync across devices or users. Do not use a
real/reused password. There is no payment processing or live vehicle inventory.

For production use, connect the UI to a backend such as Firebase or Supabase
with proper authentication, database rules and server-side booking validation.

GitHub Pages deployment
-----------------------
Replace your existing index.html, style.css and script.js with these files,
commit the changes, and push to your repository's deployment branch.
