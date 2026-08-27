# Mandapam Master

Build a frontend-only mobile-friendly admin ERP website for Mandapam

Build a fully responsive, mobile-first admin ERP website called MANDAPAM ERP for managing a hotel/lodge, banquet hall, and restaurant from a single dashboard.

This is a frontend-only application. Do not build any backend, database, authentication API, or server. Store all data in React state and browser localStorage so the app behaves like a working demo that can later be connected to a backend.

Tech stack

Use:

React

TypeScript

Tailwind CSS

Recharts

FullCalendar

React Hook Form

Lucide React icons

The website should feel like a premium hotel ERP dashboard with a clean modern UI.

Design style

Create a luxurious but simple interface.

Colors:

Deep maroon (#7A1F1F)

Gold (#C9A227)

White

Light gray

Use:

Rounded cards

Soft shadows

Clean typography

Spacious layouts

Smooth animations

Touch-friendly buttons

Mobile-first layout

The website must be optimized for mobile phones.

Include:

Bottom navigation

Responsive sidebar

Mobile cards

Swipe-friendly sections

Sticky action buttons

Responsive tables

Large tap targets

Desktop should have a collapsible sidebar.

Admin dashboard

Create a beautiful dashboard showing:

Available rooms

Occupied rooms

Reserved rooms

Rooms under maintenance

Hall booking status

Active restaurant orders

Today's check-ins

Today's check-outs

Today's revenue

Monthly revenue

Pending payments

Add charts:

Daily revenue

Monthly revenue

Occupancy rate

Restaurant sales

Payment method breakdown

Sidebar navigation

Create the following sections:

Dashboard

Rooms

Hall

Bookings

Calendar

Restaurant

Payments

Reports

Floor Map

Daily Closing

Audit Log

Settings

Room management

Create a room management page.

Features:

Room cards

Room list

Search

Filter

Update room price

Update room status

Room statuses:

Available

Occupied

Reserved

Maintenance

Use colored badges.

Hall management

Assume there is only one banquet hall.

Features:

Hall availability

Booking calendar

Block dates

Booking list

Hall status card

Booking management

Create two tabs.

Room bookings

Fields:

Booking ID

Customer name

Phone number

Aadhaar number

Check-in

Check-out

Guests

Advance paid

Pending amount

Payment mode

Status

Actions:

Add booking

Edit

Cancel

Check in

Check out

Generate invoice

Hall bookings

Fields:

Booking ID

Customer name

Phone

Aadhaar

Event type

Event date

Guest count

Advance

Pending

Payment mode

Status

Actions:

Add booking

Edit

Cancel

Block date

Generate invoice

Use modal forms.

Calendar

Create a monthly booking calendar.

Show:

Room bookings

Hall bookings

Check-ins

Check-outs

Blocked dates

Use different colors for each event type.

Restaurant management

Create nested pages.

Menu

Add item

Edit item

Delete item

Update price

Enable/disable item

Out of stock toggle

Tables

Show restaurant tables as cards.

Statuses:

Vacant

Occupied

Preparing

Ready

Bill pending

Allow adding and removing tables.

Orders

Create an order screen where the admin can:

Select table

Add menu items

Update quantity

Add notes

Change order status

Statuses:

New

Preparing

Ready

Served

Kitchen view

Create a dedicated kitchen dashboard.

Show:

Active orders

Time elapsed

Table number

Order items

Allow status updates.

Billing

Generate a restaurant bill preview.

Include:

Items

Quantity

Price

Discount

GST toggle

Total amount

Payment status

Add:

Print bill button

Download invoice button

Generate a professional invoice layout.

Payment management

Create a payment tracking page.

Include:

Room payments

Hall payments

Restaurant payments

Methods:

Cash

UPI

Card

Track:

Advance

Pending

Paid

Payment history

Reports and analytics

Create interactive charts.

Sections:

Revenue

Daily

Weekly

Monthly

Rooms

Occupancy

Revenue by room

Hall

Monthly bookings

Revenue

Restaurant

Best selling items

Peak order hours

Average bill

Category sales

Payments

Paid vs pending

Payment method distribution

Add export buttons.

QR code page

Create a page showing QR codes for restaurant tables.

For each table display:

QR code

Table number

Copy link button

Download QR button

Live floor map

Create a visual floor layout.

Rooms:

Green = Available

Red = Occupied

Blue = Reserved

Gray = Maintenance

Hall:

Available

Booked

Restaurant tables:

Vacant

Ordered

Preparing

Ready

Bill pending

Allow clicking any room or table to view details.

Notifications

Create a notification center.

Notification cards:

New booking

Payment received

Kitchen order ready

Bill pending

Upcoming check-in

Upcoming check-out

Add unread badges.

Daily closing report

Create a beautiful summary page.

Show:

Room revenue

Hall revenue

Restaurant revenue

Total revenue

Cash collection

UPI collection

Card collection

Pending payments

Include summary cards and charts.

Audit log

Create a timeline of activities.

Log examples:

Booking edited

Booking cancelled

Room status changed

Payment updated

Invoice generated

Hall blocked

Menu updated

Include timestamps.

Settings

Create forms for:

Business information

GST

Taxes

Discounts

Room pricing

Hall pricing

Restaurant settings

Demo behavior

Since there is no backend:

Preload realistic demo data

Save all changes in localStorage

Keep dashboard numbers updated automatically

Update charts dynamically

Update room and table statuses instantly

Simulate notifications

UI quality

The final design should look like a professional hotel and restaurant ERP system, comparable to a commercial SaaS dashboard.

Prioritize:

Beautiful responsive design

Fast mobile usability

Clean component architecture

Reusable UI components

Realistic data

Smooth user experience

Generate the complete React frontend with all pages, components, routing, localStorage persistence, charts, calendar, invoice layouts, and mobile responsiveness.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://mandapam-zen.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2c93a497-efff-4b3d-bbe1-43a530ee6799).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
