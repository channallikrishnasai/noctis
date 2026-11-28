# NOCTIS

A fragrance house concept. Five perfumes sit in five lit niches carved into a dark basalt wall. Hover one to light it, select it to come closer, then read the notes and add it to your bag.

## Features

- **Five niches:** hover to light a bottle, click to bring it up close.
- **Close-up view** with notes (top, heart, base), size and price.
- **Previous / next** to move through the collection.
- **Bag** with quantities, a running subtotal, and a flight animation when you add.
- **Prices in rupees (₹).** Checkout is not connected to payments.
- **Works on desktop and phone.** Phones get their own portrait images.

## Run it

Requires Node.js 18 or newer. There is nothing to install.

```
npm start
```

Then open http://localhost:3004. Set `PORT` to use another port.

## Project layout

| Path | What it is |
| --- | --- |
| `index.html` | Page markup. |
| `basalte.css` | Layout, type and motion. |
| `basalte.js` | Perfume data, wall, close-up, bag and sheet logic. |
| `media/` | Wall and close-up images at several widths, for desktop and phone, plus thumbnails. |
| `fonts/` | Typefaces. |
| `server.js` | Small static server. |

## Notes

- Images are provided at the sizes the page asks for, so the first load of the wall downloads the size for your screen.
