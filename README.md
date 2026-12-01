# CoffeeShop by Kamran

A coffee shop website with a menu, cart, checkout, order tracking and a contact form.
React + Vite on the front end, an Express server for the API.

## Run locally
```
npm install
npm run dev        # http://localhost:3000
```

## Run for production
```
npm install
npm run build
npm start
```
Host it on a service that runs Node.js (Render, Railway, Fly.io). Static hosts
(GitHub Pages, Netlify static) will not work because the site needs the server.

## Notes
- Orders and accounts are saved in `.data/store.json`. Many hosts wipe local files on
  restart, so use a persistent disk or a database for real use.
- This is a demo: the phone numbers, addresses, email and promo code are sample values.
