# ZarzuoAI — Portfolio Website

Marketing and portfolio site for **ZarzuoAI — AI Engineering & Automation Consultancy**, founded by Mohamed Anas.

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · React Three Fiber / Three.js · GSAP ScrollTrigger · Motion

---

## Quick start

```bash
npm install
cp .env.example .env.local   # then fill in values (optional for local dev)
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build, locally
npm run typecheck
```

---

## Project structure

```text
src/
├── app/
│   ├── layout.tsx              # fonts, metadata, JSON-LD, header/footer
│   ├── page.tsx                # home page — composes the sections
│   ├── services/[slug]/        # 9 statically generated service pages (SEO)
│   ├── privacy/                # privacy note for the contact form
│   ├── api/contact/route.ts    # enquiry delivery (Resend)
│   ├── sitemap.ts, robots.ts, opengraph-image.tsx
├── components/
│   ├── layout/                 # Header, Footer
│   ├── sections/               # Hero, Capabilities, Services, Work, Process, About, Stack, Faq, Contact
│   ├── three/                  # 3D mascot (isolated, lazy-loaded)
│   │   ├── RobotStage.tsx      # lazy mount, WebGL detection, fallback, scroll link, GLB detection
│   │   ├── RobotScene.tsx      # Canvas, lights, environment, shadows, adaptive DPR
│   │   ├── RobotGLB.tsx        # Meshy GLB loader (animations, head-bone tracking)
│   │   ├── RobotModel.tsx      # procedural robot (fallback / default)
│   │   └── textures.ts         # procedural LED face & panel textures
│   ├── work/Diagrams.tsx       # illustrative SVG architecture diagrams
│   └── ui/                     # Button, Logo, Icons, Reveal, SectionHeading, StatusBadge
├── content/                    # services, projects, skills/process/FAQ — edit copy here
└── lib/
    ├── site.ts                 # brand + contact details (single source of truth)
    ├── enquiry.ts              # shared form schema & validation (client + server)
    └── robot-store.ts          # tiny store: UI → mascot mood (idle/attentive/happy/wave)
```

All contact details live in `src/lib/site.ts`; all copy lives in `src/content/`.

---

## The 3D mascot

**Current model:** `public/models/zarzuo-robot.glb` (1.85 MB) was generated from the robot reference
image with **TRELLIS** (Microsoft's open-source image-to-3D model, via the public
`trellis-community/TRELLIS` Hugging Face Space), with 1024 px textures and a simplified mesh.
It is not rigged, so the site animates it as a whole: entrance, gentle float, cursor-following turn,
scroll-linked turn, and a hop-and-wiggle when clicked. Cyan LED areas are detected from its texture
and made to glow at load time.

**Journey (desktop, ≥1024 px):** the robot lives on one fixed, click-through 3D layer and travels
through the page. It starts large in the hero, then flies (hopping and leaning) to a page margin at each
section — Approach, Services, Work, Process, About, Technology, FAQ, Contact — alternating sides and turning
toward the content; at Contact it greets you. The route is defined in `ROUTE` in
`src/components/three/RobotJourney.tsx`. On narrow desktops it becomes a small bottom-right companion;
on phones/tablets it stays in the hero.

**Reduced motion:** if the visitor's OS asks for reduced motion (on Windows: Settings → Accessibility →
Visual effects → *Animation effects* off), the robot still changes position per section and follows the
cursor, but without flying, hopping, floating or the entrance animation.

To regenerate or swap it, replace that file — any GLB works (TRELLIS, Hunyuan3D, Meshy …).

### Using a Meshy AI model (adds rigging & animations)

The site automatically uses a Meshy-generated model when this file exists:

```
public/models/zarzuo-robot.glb
```

If it is missing or fails to load, the built-in procedural robot is shown instead.

**1. Generate in Meshy**

1. Go to [meshy.ai](https://www.meshy.ai) → **Image to 3D**.
2. Upload the robot reference image (`AI Robot.avif` — convert to PNG/JPG first if Meshy rejects AVIF).
3. Pick the best result; regenerate or refine texture until the face, visor and cyan panels look right.
4. *Optional but recommended:* use **Animate / Rig** to rig it as a humanoid and add animations.
   The site recognises clip names containing **idle**, **wave** (or *waving/greet/hello*) and **walk**.
5. Download as **GLB**.

**2. Optimise it (important — Meshy exports are often 10–50 MB)**

```bash
npx @gltf-transform/cli optimize "path/to/meshy-export.glb" public/models/zarzuo-robot.glb \
  --compress meshopt --texture-compress webp --texture-size 1024
```

Aim for **under ~3 MB**. Meshopt geometry and WebP textures are decoded locally by the site (no external decoder).

**3. Check it** — `npm run build && npm start`, open the site. The model is auto-scaled to the scene and
placed on the floor. If it faces away from the camera, rotate it 180° in Meshy/Blender before exporting.

Behaviour with the GLB:

- Entrance rise-and-turn, scroll-linked turn as the hero leaves the screen.
- Head follows the cursor (uses the rig's head bone if present; otherwise the whole model turns).
- `idle` clip loops; clicking the robot or sending the contact form plays `wave`.
- Reduced-motion users get no flying, floating or hopping; cursor-following stays.

### Procedural robot (default fallback)

`RobotModel.tsx` is a hand-built 3D reconstruction of the reference mascot using real geometry
(lathe-turned torso, gauntlets and shins; spherical helmet with an inset visor) and canvas-drawn
LED textures (pixel face with expressions, chest glyph, panels). It is a faithful approximation,
not an image-to-3D conversion.

### Performance & accessibility

- The 3D bundle is code-split and mounted only after the browser is idle — it never blocks first paint.
- Rendering pauses when the hero is off-screen; DPR adapts to device performance.
- No WebGL → static brand image. Low-power devices → reduced resolution, no contact shadows.
- `prefers-reduced-motion` → no entrance, flying or floating; the robot still follows the cursor and changes position per section.

---

## Contact form

`POST /api/contact` validates on the server (shared rules in `src/lib/enquiry.ts`) and sends the
enquiry by email through [Resend](https://resend.com).

Abuse protection: hidden honeypot field, minimum time-to-submit, best-effort per-instance rate limit
(5 per 10 min per IP). For a stricter, global limit, back it with a shared store such as Upstash Redis.

**Honest fallback:** if `RESEND_API_KEY` is not set (or delivery fails), the API returns an error and the
form says the message was *not* sent, then offers **Send via WhatsApp** and **Send via email** buttons
pre-filled with the enquiry. It never shows a false success.

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | For form delivery | Resend API key. Server-side only. |
| `CONTACT_TO_EMAIL` | No | Inbox for enquiries. Default `zarzuo.com@gmail.com`. |
| `CONTACT_FROM_EMAIL` | For production | Verified sender, e.g. `ZarzuoAI Website <hello@zarzuo.in>`. |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical URL for metadata/sitemap. Default `https://zarzuo.in`. |

Resend's test sender `onboarding@resend.dev` only delivers to the email address that owns the Resend
account. To send to any inbox, verify your domain in Resend (DNS records) and use an address on it.

---

## Deploying to Vercel

1. Push this folder to a Git repository (GitHub, GitLab or Bitbucket). `.env*` files are git-ignored.
2. In Vercel: **Add New → Project → Import** the repository. Framework preset: **Next.js** (auto-detected).
   Build command `next build`, output handled automatically.
3. **Settings → Environment Variables**: add the variables above for *Production* (and *Preview* if wanted).
4. **Deploy.** Then verify:
   - the home page loads and the robot renders;
   - `/sitemap.xml` and `/robots.txt` respond;
   - submit a test enquiry and confirm it arrives in the inbox.
5. **Custom domain** (later): Settings → Domains → add the domain and follow the DNS instructions.
   Update `NEXT_PUBLIC_SITE_URL` if it differs from `https://zarzuo.in`, then redeploy.

> Note: `https://zarzuo.in` currently hosts the Emirates Call Taxi site. Choose the portfolio's final
> domain before going live and set `NEXT_PUBLIC_SITE_URL` accordingly.

---

## Design

- **Type:** Instrument Sans only. Headlines use its condensed width (`display` utility in `globals.css`).
- **Colour:** true black page, `#101011` alternate bands, `#1d1d1f` raised surfaces, and one accent —
  visor cyan `#2fd8ff` — reserved for actions (buttons, links, focus).
- **Structure:** no label above every heading, no gradient text, no numbering unless the content is a
  real sequence (only *Process* is), lists instead of card grids.
- **Motion:** the travelling robot is the page's one piece of ambient motion; sections do not fade in.

## Content rules

The site contains **no** invented testimonials, client logos, metrics, awards or certifications.
Testimonials live in `src/content/testimonials.ts`: add only a client's own, approved words. While
that list is empty, the Testimonials section is hidden.
Every project carries an explicit status label (Business Project / Professional Experience /
Working Prototype / Technical Demonstration). Keep it that way when adding work — update
`src/content/projects.ts`.
