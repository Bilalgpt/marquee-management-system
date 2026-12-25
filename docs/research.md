# Marquee Business Tracking System — Research Notes

> Research gathered 2026-12-25. Purpose: understand the marquee hire business
> domain before designing a tracking system.

## 1. What is a "marquee business"?

A **marquee / tent hire business** rents out large event tents (marquees) and
related equipment for weddings, parties, corporate events, exhibitions, etc.
The operator **owns** the structures and **hires them out by the day/week**,
including **delivery, setup (build), and takedown (breakdown)**.

Key insight from research: *this is fundamentally a **logistics operation**, not
just a rental shop.* Profit vs. loss is decided by how well transport, cleaning,
storage and equipment reuse are managed between jobs.

> "One booking is really a sequence of separate physical events, spread across
> weeks, that all have to land on the same structure without contradicting each
> other." — i.e. the same physical marquee gets booked, delivered, built, used,
> broken down, cleaned, and stored, then re-booked.

## 2. How the business works (lifecycle)

A single customer booking spans multiple physical stages over time:

1. **Enquiry / quote** — assess event: guest count, space, size, design, date.
2. **Booking confirmed** — deposit taken, contract e-signed.
3. **Allocation** — reserve specific physical structure + components for the dates.
4. **Delivery** — transport to site (van/truck + crew scheduled).
5. **Build / setup** — erect the marquee and add-ons on site.
6. **Event period** — item is "out" and unavailable to others.
7. **Breakdown / takedown** — dismantle.
8. **Collection / return** — transport back.
9. **Cleaning & inspection** — check for damage, clean.
10. **Storage** — back into inventory, available again.
11. **Invoice / final payment** — balance settled.

Pricing is usually by **size × duration**, with a base rate covering delivery,
setup, takedown and a cleaning pass.

## 3. Inventory is component-level (critical)

Marquees are not single items — they are **kits of components** that must all be
tracked and available:

- Frame bays / sections, poles, roof canvas
- Flooring panels, carpet
- Sidewalls (solid, window, clear/glass)
- Lighting, heating, generators
- Rain gutters, linings/drapes
- Furniture add-ons (tables, chairs, dance floor, stage sections)

Implication: the system needs **both** complete-item tracking (a 6×12m marquee)
**and** component tracking (how many flooring panels / bay sections exist), so a
build can't be promised if a sub-component is already out on another job.

## 4. Add-ons / upsells (raise average order value)

- Basics: flooring, lighting, sidewalls, rain gutters
- Popular upgrades: clear roof panels, glass walls, interior curtains/linings,
  heating, lined ceilings, dance floors, staging, furniture

## 5. What existing marquee software does (feature benchmark)

Surveyed: Point of Rental, Marquee Tech, Rentablez, Eventory, GoodEvent. Common
feature set:

**Inventory & availability**
- Central inventory hub; serialised, bulk, and **kit/component** inventory
- Availability search for any date range (prevent overbooking / double-booking)
- Barcode / QR / RFID scanning + labels; bulk import from Excel
- Low-inventory warnings

**Bookings & orders**
- Online reservations / booking requests; customer item catalogue with images
- Quotes → orders → contracts with **e-signature**
- Deposits + online payments
- Multi-branch support (each branch keeps own bookings/inventory, owner sees all)

**Logistics / operations**
- Digital picking lists
- Delivery / dispatch scheduling + tracking
- Staff and vehicle scheduling
- Sub-rental management (hiring in extra kit when overbooked)
- Mobile inspections, maintenance tracking

**Finance & admin**
- Invoicing with VAT/GST, payments
- CRM / customer records
- Reports (consolidated across branches)
- Event-design integration (e.g. PartyCAD / layout tools)

## 6. Implications for OUR tracking system (candidate core modules)

| Module | Why it matters |
|--------|----------------|
| **Inventory (items + components/kits)** | Avoid promising kit that's partly out |
| **Availability calendar** | Prevent double-booking across the date range |
| **Bookings / quotes / contracts** | Core workflow, deposits + balance |
| **Customers (CRM)** | Repeat clients, contact, history |
| **Job logistics** | Delivery, build, breakdown, collection scheduling |
| **Crew & vehicle scheduling** | Right people + transport per job |
| **Status tracking per item** | Available → reserved → out → returned → cleaning → storage |
| **Maintenance / damage / cleaning** | Keep kit in service, track repairs |
| **Invoicing & payments** | Deposits, balances, VAT |
| **Reporting** | Utilisation, revenue, busiest kit |

### Minimum viable tracking system (MVP)
Focus on the thing that loses money if gotten wrong: **don't double-book a
physical structure/component across overlapping dates.**

1. Inventory list (items + how many of each component exist)
2. Bookings with start/end dates tied to specific inventory
3. Availability check that blocks overlapping allocations
4. Job status pipeline (booked → delivered → out → returned → cleaned → available)
5. Customer records

Everything else (payments, crew scheduling, reports, online portal) layers on top.

## 7. Open questions for the user (to scope the build)

- Single operator or multi-branch?
- Do you want a customer-facing online booking portal, or internal-use only?
- Depth of inventory tracking: whole marquees only, or down to each pole/panel?
- Need payments/invoicing + VAT, or is finance handled elsewhere?
- Crew & vehicle scheduling in scope for v1?
- Preferred stack / platform (web app, desktop, mobile)? Any existing data to import?

## Sources
- [Start a Tent & Marquee Hire Business](https://www.khoicapital.co.za/start-tent-marquee-hire-business/)
- [Marquee and Tent Hire Software: Managing Complex Rental Orders (Renttix)](https://www.renttix.com/en-gb/articles/marquee-tent-hire-software-guide)
- [Benefits of Marquee Hire](https://www.marqueetentsforsale.com/benefits-of-marquee-hire.html)
- [Point of Rental — Event & Tent](https://www.point-of-rental.com/gb/solutions/event-tent/)
- [Marquee Tech — Features](https://www.marqueetech.io/features)
- [Rentablez](https://rentablez.com/)
- [Eventory](https://eventorysoftware.com/)
- [GoodEvent — Marquee Hire](http://goodevent.com/industries/marquee-hire)
