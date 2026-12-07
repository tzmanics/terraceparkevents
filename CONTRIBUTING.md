# Contributing

Thank you for helping! You do not need to be a programmer to help. Reporting something confusing or hard to read is valuable.

## Report a bug or suggest a change

1. Open the Issues tab on GitHub and choose Bug report or Feature request.
2. Say what you were trying to do, what happened, and what device and browser you use. A screenshot is welcome, but please do not include anyone's private information.

Security problems should be reported privately. See SECURITY.md.

## Run the project on your computer

You need Node.js 20 or newer and the Netlify CLI (`npm install --global netlify-cli`).

```
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:8888. Run `npm run seed` for fake sample events and `npm test` for the tests. The README has more detail.

## Code style

- Plain HTML, CSS, and vanilla JavaScript (ES modules). No frameworks, no build step, no CSS framework.
- Please do not add new dependencies without opening an issue to discuss it first. The only runtime dependency is `@netlify/blobs`.
- Keep it small and readable. The whole site should stay under 35 KB of HTML, CSS, and JavaScript.
- No photos, emoji, or decorative graphics. The pencil is the only icon.
- Do not use em dashes or en dashes in text. Use commas, colons, or the word "to".
- Show event text with `textContent`, never `innerHTML`.

## The accessibility bar

We aim for WCAG 2.2 AA. Many neighbors use phones, large text, screen readers, or only a keyboard. Every change must keep these working:

- Everything can be used with the keyboard alone, with a visible focus ring.
- Buttons and links are at least 44 by 44 pixels.
- Text is at least 1rem and has strong contrast.
- Nothing relies on color alone. Use words too.
- The page works at 320 pixels wide and at 200 percent zoom with no sideways scrolling.

## Open a pull request

1. Fork the repository and make a branch.
2. Make your change and run `npm test`.
3. Try it in a browser, with only the keyboard, and on a narrow screen.
4. Open a pull request and fill in the checklist.

## Pull request checklist

- [ ] Tests pass (`npm test`)
- [ ] I tried it with the keyboard only
- [ ] I tried it on a narrow phone screen and at 200 percent zoom
- [ ] No new dependencies, no dashes used as punctuation
- [ ] I did not commit a password or other secret

By taking part you agree to follow our Code of Conduct.
