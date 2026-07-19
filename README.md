# Arts

A responsive, no-build Arts storefront for Pakistan, with one integrated administration area. Open `index.html` in a browser to explore the customer experience, then use `admin-login.html` for administration.

## Included

- Gift-first navigation (Cards, Gifts and Dolls), then Stationery and Boutique
- One shared browser data store for catalogue, inventory, orders, home content, branding, customers and dashboard controls
- Product, category, order, customer, inventory, website content, logo/branding, settings, employee and profile management
- PKR pricing, Pakistan-wide delivery settings, persistent bag, checkout and 16-digit order numbers
- Customer registration/login plus administrator login at `admin-login.html` (`admin` / `admin` for the local demo)

## Notes

The original starter template was sourced from ThemeWagon. This project keeps the lightweight static HTML architecture while replacing the retail experience, styles, content, and interactions.

Authentication and persistence are implemented entirely in the browser because this is a static project. It is appropriate for a local demo, but production use requires a server-side identity service, secure cookies, HTTPS, rate limiting and a real database/payment backend.
