# CEII website

The website of the Cambodia Education Innovation Institute. It is plain HTML, CSS and JavaScript, runs free on GitHub Pages, and has its own editor.

## Address

This folder is part of the `sokunrithlab` repository, which already runs on GitHub Pages. Anything saved here on the `main` branch goes live in a minute or two:

https://sokunrith.github.io/sokunrithlab/ceii/

To move CEII to its own address later, copy everything in this folder to the top level of another repository and turn on Pages there.

## Edit the website

1. Open `https://sokunrith.github.io/sokunrithlab/ceii/admin.html`.
2. Choose a part of the website on the left and change it. The preview updates as you type.
3. Press **Publish**. The first time, the editor asks for a GitHub token and shows how to make one (**Only select repositories** → `sokunrithlab`; **Contents: Read and write**).
4. The live website updates in a minute or two.

You can change all text, prices, services, tables, courses, people, news, pictures, menu links and colours, and add new services and pages. Khmer text works in every field.

Without a token: press **Download content**, then upload `content.js` to this folder in place of the old file.

The editor page itself can be opened by anyone, but nobody can publish without a token. Keep yours private. If you lose it, delete it under GitHub **Settings → Developer settings → Personal access tokens**.

## Before you share the address

- Add an email address under **Contact**. The enquiry form stays hidden until you do.
- Check the indicative fees under **Services**.
- Add names and photos under **About page → People**.
- Confirm the institute's name is available for registration.

## Files

| File | What it is |
|---|---|
| `content.js` | All words, prices and links. The editor changes this file. |
| `admin.html`, `js/admin.js`, `css/admin.css` | The editor |
| `index.html`, `services.html`, `about.html`, `contact.html`, `page.html` | Pages |
| `js/app.js` | Draws the pages from `content.js` |
| `css/` | Design: `tokens.css` (colours, sizes), `components.css`, `site.css` |
| `images/`, `fonts/` | Pictures and the Kantumruy Pro typeface (SIL Open Font License) |
