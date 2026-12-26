# ⚡ VoltPro: Electrical Tools Store & Appliance Repair Booking

A fully responsive e-commerce website for selling electrical tools and booking home appliance repair services. Built with semantic HTML, CSS and vanilla JavaScript, with no frameworks or libraries.


## Features

### 🛒 Shop
- 32 electrical products across 8 categories (hand tools, power tools, cables and wires, switches and sockets, lighting, circuit protection, testing and measuring, safety gear)
- Category photo cards, filter buttons and live search
- Add to Cart buttons with toast notifications

### 🧺 Cart
- Sliding cart drawer with quantity controls, remove and clear options
- Live subtotal, with the cart saved in the browser (`localStorage`)

### 🔧 Repair services and technicians
- 8 appliance repair services, each offered as **pick-up and repair**, **home service**, or both
- Technician and apprentice profiles with specialties and availability
- "Book Now" buttons that pre-fill the booking form

### 📅 Booking form
- Smart form: unavailable options are disabled, and the address section appears only when needed
- Full validation, including Nigerian phone numbers and date and time-slot checks
- Confirmation with a reference number

### 💳 Checkout and payment portal
- Separate flows for **product orders** and **service bookings**
- Payment methods: card, bank transfer, and pay on delivery or after service
- Delivery fee logic, order summary and printable-style receipts
- Pay for an existing booking using its reference number

### 📬 Contact and footer
- Click-to-call and click-to-email cards
- Contact form with validation and a ready-to-send email
- Footer links that filter the shop, select a service, open the cart and more

### ♿ Quality
- Mobile-first and responsive, from small phones to large desktop screens
- Semantic HTML, skip link, keyboard navigation, focus rings and ARIA labels
- Respects the reduced-motion setting
- Lazy-loaded images with fallback placeholders

## Built with

- HTML5 (semantic elements, `<dialog>`, `<fieldset>`, `<details>`)
- CSS3 (Grid, Flexbox, custom properties, media queries)
- JavaScript (ES6+, DOM, `localStorage`, `IntersectionObserver`)

## Project structure

```
electrical-store/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
└── images/
    ├── hero/
    ├── categories/
    ├── products/
    └── services/
```

## Run locally

1. Clone the repository
   ```bash
   git clone https://github.com/Ola2245/voltpro-electrical-store
   ```
2. Open the folder in VS Code
3. Right-click `index.html` and choose **Open with Live Server**

## ⚠️ Current limitations

- **Card payments are simulated (demo mode).** No real money is processed. Set `PAYMENT_DEMO_MODE = false` in `js/main.js`, and connect a payment gateway such as Paystack or Flutterwave, for real payments.
- **Orders, bookings and messages are stored in the visitor's browser** (`localStorage`). There is no backend yet.


**Ezekiel Victor Beulah**
www.linkedin.com/in/ezekiel-victor-bb5505446

## License

