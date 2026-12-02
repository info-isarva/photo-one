# Photo One — application code

Next.js 15 (App Router) + TypeScript + Tailwind CSS v4.

UI is built from the Stitch export in `../stich_design/` (design system + home, dashboard, live camera screens).

## Run

```bash
cd code
npm install
npm run dev
```

Open http://localhost:3000

## Routes so far

| Route | Screen |
|-------|--------|
| `/` | Landing (Stitch home) |
| `/login` | Login |
| `/dashboard` | Customer orders (Stitch dashboard) |
| `/order/new` | Wizard: details |
| `/order/new/country` | Wizard: country |
| `/order/new/guidelines` | Wizard: rules |
| `/order/new/camera` | Live camera + checks (Stitch) |
| `/order/new/preview` | Watermark preview + pay CTA |

## Design tokens

From Stitch `DESIGN.md`: Outfit + Public Sans, primary `#0F4C81`, coral CTA `#FF5733`, emerald pass `#10B981`.

## Next (not done yet)

- Prisma + PostgreSQL
- Real MediaPipe face guidance
- rembg worker, Ziina, Brevo APIs
- Admin panel `/admin`
