# Terrace Park Community Events

One web page that lists upcoming community events in Terrace Park, Ohio: when, where, what, tickets, and who to contact.

Live site: https://terraceparkevents.com

## How it works

Anyone can open the page and read the events. Organizers add, edit, and delete events from that same page. They click "Add event" or the small pencil on an event, type one shared organizer password, and fill in a form that pops up. There is no separate admin page and no accounts. The password is stored as a setting in Netlify, not in the code. Events are saved in Netlify Blobs, a simple storage service that comes with Netlify. The page shows only upcoming events, soonest first. Events happening today are still shown. All dates use Eastern time.

The site is plain HTML, CSS, and JavaScript. There is no build step and no framework. The only dependency is `@netlify/blobs`.

## Deploy it (no coding needed)

1. Put this folder in a GitHub repository (see "Create the GitHub repository" below if you have not yet).
2. Sign in to Netlify and choose Add new site, then Import an existing project. Pick the GitHub repository. Netlify reads `netlify.toml`, so you can leave the build settings as they are. Click Deploy.
3. In Netlify, open Site configuration, then Environment variables. Add a variable named `ADMIN_PASSWORD`. For the value, choose a password and share it only with organizers.
4. Open Deploys and choose Trigger deploy, then Deploy site, so the new setting is picked up.
5. Open the site and click Add event to check that the password works.

If `ADMIN_PASSWORD` is missing, nobody can add, edit, or delete events. The page still shows events.

### Connect terraceparkevents.com

1. In Netlify, open Domain management and choose Add a domain. Enter `terraceparkevents.com`.
2. Netlify shows the DNS records to set. Either switch the domain to Netlify DNS (easiest, change the name servers at your registrar), or add the records Netlify lists at your current DNS provider.
3. Wait for DNS to update (minutes to a few hours). Then in Domain management, under HTTPS, choose Verify DNS configuration and Provision certificate.
4. Visit https://terraceparkevents.com and confirm the padlock shows.

## Change the password

1. In Netlify, open Site configuration, then Environment variables.
2. Edit `ADMIN_PASSWORD` and save.
3. Open Deploys and trigger a new deploy.

Anyone already signed in on an open browser tab will be asked to unlock again the next time they save.

## Use the page (for organizers)

### Add an event

1. Click Add event at the top of the page.
2. Type the organizer password and click Unlock. You only need to do this once per browser tab.
3. Fill in the form. Required fields say "(required)". Everything you enter, including contact details, is shown publicly.
4. Click Save event.

### Edit an event

1. Find the event and click the pencil at its bottom right corner.
2. Change what you need. If the date, place, or other details changed, check "Details changed from the original" so visitors see an "Event changed" label. If the event is off, check "This event is cancelled." It stays in the list with a "Cancelled" label.
3. Click Save event.

### Delete an event

1. Click the pencil on the event.
2. Click Delete event, on the left side of the form.
3. Click Yes, delete event. Click Keep event if you changed your mind. Deleting cannot be undone.

### Good to know

- Past events are hidden from the page, so they cannot be edited or deleted from it. If you need to change one, move its date to today or later first, which is only possible while it is still showing.

## Run it on your computer

You need Node.js 20 or newer and the Netlify CLI.

```
npm install
npm install --global netlify-cli
cp .env.example .env
```

Edit `.env` and set `ADMIN_PASSWORD` to any password you like. Then:

```
npm run dev
```

Open http://localhost:8888. To fill the page with five fake sample events:

```
ADMIN_PASSWORD=your-local-password npm run seed
```

The seed script refuses to run against anything except a local server.

## Run the tests

```
npm test
```

These check the date and time rules (this week, this weekend, this month, midnight, and daylight saving changes).

## Where the data lives and how to export it

Events are stored in Netlify Blobs, in a store named `events`, one item per event. Past events stay stored even though the page hides them.

To download every event, past and upcoming, as one JSON file:

1. In Netlify, open Site configuration, General, and copy the Site ID.
2. In Netlify, open User settings, Applications, and create a personal access token.
3. Run:

```
NETLIFY_SITE_ID=your-site-id NETLIFY_AUTH_TOKEN=your-token npm run export > events-export.json
```

Do not share the token or commit the exported file.

## Create the GitHub repository

```
gh repo create tzmanics/terraceparkevents --public --source=. --remote=origin
git push -u origin main
```

## Project structure

```
public/
  index.html            the one page
  styles.css            all styles
  robots.txt, sitemap.xml
  js/
    main.js             starts the page, ties everything together
    api.js              talks to the server
    list.js             draws the events
    filters.js          chips, date range, web address state
    password-dialog.js  the password popup
    event-dialog.js     the add and edit popup
    dates.js            date helpers, shared with the server
netlify/functions/
  events.mjs            list, add, replace, and delete events
  auth.mjs              checks the password
  lib/auth.mjs          password check helper
  lib/validate.mjs      checks every event before saving
test/dates.test.mjs     date and time tests
scripts/seed.mjs        fake sample events for local use
scripts/export.mjs      download all events as JSON
netlify.toml            Netlify settings and security headers
```

## Later

Ideas that were left out on purpose, to keep the site light and simple:

- A "Duplicate event" button
- A way to read past events from the server
- A cost field and a contact role field
- Events that last more than one day
- "Add to my calendar" files
- Email reminders or a newsletter
- A separate password for each organizer
- Limits on how fast someone can try passwords
