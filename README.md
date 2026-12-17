# QR Studio

[Open QR Studio](https://harsh-052005.github.io/qr-studio/)

Design QR codes for websites, text, Wi-Fi, email, WhatsApp, contacts, and social profiles. Customize colors, patterns, corner shapes, logos, and frames, then export PNG, SVG, or PDF.

## How it works

QR Studio generates codes in your browser. It decodes a rendered preview and compares the result with your content before enabling downloads. Test the final artwork with a phone before printing, especially when using transparency or a large logo.

Saved designs live in this browser's local storage. They can include readable Wi-Fi passwords and contact details. Anyone who can scan a code can read its contents.

## Run locally

Use Node.js 22.13 or newer and npm.

```sh
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000). With the dev server running and Google Chrome installed, run `npm test` in another terminal to exercise the editor and downloads.

## Build

Use `npm run build` followed by `npm start` to run a production Next.js server. For a static website, run `STATIC_EXPORT=1 npm run build` and serve the contents of `out/`. Set `BASE_PATH` to the URL prefix, such as `/qr-studio`, when deploying under a subdirectory.

## Credits

Built with Next.js, TypeScript, Tailwind CSS, Framer Motion, Lucide, QR Code Styling, jsQR, and pdf-lib. [Third-party notices](public/THIRD-PARTY-NOTICES.txt) include the licenses for Inter and Space Grotesk.

## License

[QR Studio license](LICENSE) · Copyright © 2026 Harsh Sinha. All rights reserved.

Pushes to `main` trigger [the GitHub Pages workflow](.github/workflows/pages.yml).
