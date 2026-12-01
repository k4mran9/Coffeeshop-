# CoffeeShop by Kamran

A coffee shop website where customers can browse the menu, add items to a bag, check out and track their orders.

**Live site:** https://coffeeshop-ec13.onrender.com/

## Features
- Menu with search, category filter and sorting
- Product details and a shopping bag with promo code support
- Checkout with delivery or cafe pickup, and cash on delivery
- Sign in / create account and order tracking
- Contact form and cafe locations
- Works on phones and desktops

## Tech stack
- **Front end:** React, TypeScript, Vite, Tailwind CSS
- **Back end:** Node.js, Express
- **Data:** in-memory store saved to `.data/store.json`

## Project structure
```
src/            React pages and components
  components/   Header, Hero, Menu, Cart, Orders, Contact ...
  api/          Calls from the page to the server
server/         Express API (catalog, cart, orders, auth, notifications)
  store.ts      Menu items, cafe locations and saved data
public/         Images and favicon
```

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
- This is a demo project: the phone numbers, addresses, email and promo code are sample
  values, and no real orders or payments are taken.

## Author
**Kamran Alam**, B.Tech CSE student at Netaji Subhas Institute of Technology, Patna.

- GitHub: [k4mran9](https://github.com/k4mran9)
- LinkedIn: [kamran-alam](https://linkedin.com/in/kamran-alam-543968318)
