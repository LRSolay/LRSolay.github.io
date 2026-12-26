# Leo Raj Solay — academic website

Static personal site for Leo Raj Solay, Ph.D. Candidate in Electrical and Computer Engineering at KAUST. The site is plain HTML, CSS, and JavaScript and is intended for GitHub Pages at [https://lrsolay.github.io](https://lrsolay.github.io).

## Local preview

From the repository root:

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080).

## Deploy to GitHub Pages

The GitHub user site repository should be named `LRSolay/LRSolay.github.io`.

1. Create a public repository on GitHub named `LRSolay.github.io` under the `LRSolay` account.
2. Push this project to that repository:

```bash
git remote add github https://github.com/LRSolay/LRSolay.github.io.git
git push -u github main
```

3. In the GitHub repository, open **Settings → Pages**.
4. Set **Source** to **Deploy from a branch**, branch `main`, folder `/ (root)`.
5. After GitHub finishes publishing, the site is available at [https://lrsolay.github.io](https://lrsolay.github.io).

Alternatively, set **Source** to **GitHub Actions**. The workflow in `.github/workflows/deploy.yml` publishes the repository root on pushes to `main`.

Because this is a user site (`username.github.io`), asset paths and the Pages base path are `/`.

## Updating content

- Page copy and the publication list live in `index.html`.
- Bulletin entries live in `js/bulletin-data.js`. Add a new object at the top of that array to publish a later update. A card may include optional `image` and `imageAlt` fields; cards without those fields stay text-only. Milestone photos live in `assets/milestones/` and open in the page lightbox when clicked. Use `imageFit: "contain"` when the photo is a certificate or graphic whose text must stay fully visible.
- Filter and search behavior lives in `js/main.js`.
- Appointment dates, validation, and Google Calendar booking live in `js/booking.js`. Setup steps are in `BOOKING_SETUP.md`.
- Visual design lives in `css/styles.css`.
- The hero portrait is `assets/leo-raj-solay.jpg`. Bulletin milestone photos are in `assets/milestones/`.
- The public contact address is `leoraj.solay@kaust.edu.sa`. A CV PDF is not bundled. The contact section uses a `mailto:` request link that can later be replaced with a file download.

## Content notes

Site text is taken from the verified academic CV. Phone numbers are omitted. The accepted *Nano Letters* paper is listed as Accepted (to appear 2027).
