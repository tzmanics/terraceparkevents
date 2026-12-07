# Security

## Reporting a problem privately

Please do not open a public issue for a security problem. Email the maintainers instead:

TODO: add a contact email address here before making the repository public.

Tell us what you found and how to see it. We will reply as soon as we can.

## How security works here, by design

This site uses one shared organizer password. There are no user accounts, no roles, and no password reset. That is intentional, to keep the site simple for volunteers. Anyone who knows the password can add, change, or delete any event. To change it, update the `ADMIN_PASSWORD` setting in Netlify.

The site is meant for public community event information only. Everything an organizer enters, including contact names, emails, and phone numbers, is shown publicly. Do not enter anything private.

What the code does to stay safe: the server checks the password on every write, limits request size, validates every field, accepts only http and https ticket links, and the page shows event text as plain text, never as HTML.
