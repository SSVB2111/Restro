# Xander's Digital Menu

A responsive, browse-only restaurant menu with a separate admin studio. Built with React, Vite and Express. Menu data is stored locally in `server/data/menu.json`; uploaded images are stored in `public/uploads/`.

## What is included

### Public menu (`/`)
- Responsive layouts for phones, tablets and desktop/laptop screens.
- Three selectable visual themes: Fresh Botanical, Elegant Minimal and Dark Luxury.
- Cover image, brand name, motto and supporting text.
- Horizontal category navigation and sideways-scrollable dish rails; the full page also scrolls vertically.
- Search across dish names, descriptions and tags.
- Tap/click a dish to see its larger photo, description, tags and price.
- No ordering, cart, payment or checkout functionality.

### Admin studio (`/admin`)
- Password-protected admin sign-in.
- Create, edit, hide/show and delete menu items.
- Change dish name, description, category, price, tags and photo.
- Add/edit/delete categories (a category with dishes must be emptied before it can be deleted).
- Upload dish photos and the storefront cover image (maximum 7 MB per image).
- Change restaurant name, motto, hero heading, supporting line and footer note.
- Change between all three storefront themes.
- Set the public menu URL and generate/download a QR code for that URL.

## Requirements

- Node.js 20 or newer (Node 22 LTS is recommended).
- npm (included with Node.js).
- Internet access while installing npm packages. The starter menu uses remote Unsplash image URLs; you can replace them with uploaded images from the admin studio.

## Run locally in VS Code

1. Extract this ZIP file.
2. Open the extracted `xanders-menu` folder in VS Code (`File -> Open Folder`).
3. Open the VS Code terminal (`Terminal -> New Terminal`).
4. Install dependencies:

   ```bash
   npm install
   ```

5. Create your local environment file.

   **Windows PowerShell:**
   ```powershell
   Copy-Item .env.example .env
   ```

   **Linux / macOS:**
   ```bash
   cp .env.example .env
   ```

6. Open `.env` and set your own admin username and password. For example:

   ```env
   ADMIN_USERNAME=admin
   ADMIN_PASSWORD=choose-a-strong-password
   SESSION_SECRET=put-a-long-random-secret-here
   PORT=4000
   ```

7. Start the frontend and backend together:

   ```bash
   npm run dev
   ```

8. Open these addresses in your browser:
   - Public menu: http://localhost:5173
   - Admin studio: http://localhost:5173/admin

The credentials are the values you put in `.env`. If you do not create `.env`, the local development fallback is `admin` / `admin123`.

## Production-style local run

Build the React frontend and let Express serve it on one port:

```bash
npm run build
npm start
```

Then open http://localhost:4000. The `/admin` path opens the admin studio.

## How QR/domain updates work

The QR code encodes the exact URL saved under **Admin → QR & domain**. When you change that URL and save it, the preview regenerates and can be downloaded as a PNG.

Changing the URL here does **not** buy a domain, configure DNS, deploy the app or make a local computer publicly accessible. For a real restaurant QR, first deploy this app to a hosting provider, configure your domain to point to that deployment, then save the final `https://...` public menu URL in the QR & domain screen. Scan the downloaded QR with a phone before printing it.

## Data and image storage

- Menu content and appearance settings: `server/data/menu.json`
- Admin-uploaded photos: `public/uploads/`
- A backup of both locations is recommended before moving or redeploying the project.
- The starter project uses Express's in-memory session store, which is suitable for local development/single-process testing. For a production deployment with multiple server instances, configure a persistent session store and HTTPS cookie settings.
- Uploaded images should be optimised before upload. The server accepts image files up to 7 MB.

## Notes

- The initial menu items, descriptions and prices are sample content based on the supplied visual reference. Review and replace them with the restaurant's verified menu details before publishing.
- The starter photos are remote image URLs and require internet access to load. Use the admin photo upload controls to use your own restaurant photography.
- This is a local starter application, not a hosted service. Do not expose the default admin credentials to the public internet.
