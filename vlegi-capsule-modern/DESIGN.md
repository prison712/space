## Design Direction
The design centers on a **Futuristic Technical Luxury** aesthetic, leveraging the "Phoenix" design system's high-contrast dark mode as a foundation for the VLEGI Space Capsule brand. We will evolve the existing "Space" theme from a generic sci-fi look into a premium architectural product showcase. The visual hook is "Earthly Comfort in a Space-Age Shell"—blending high-tech engineering (neon blue accents, technical grids, glassmorphism) with high-end lifestyle imagery (resort settings, modular interiors). The bilingual interface (CN/EN) will use a clean, monospaced-influenced sans-serif to emphasize the "capsule" engineering aspect.

## Reference Sources
- `vendor/open-design/adapter/STATIC_POLICY.md`
- `vendor/open-design/upstream/design-systems/phoenix/DESIGN.md`
- `vendor/open-design/upstream/craft/anti-ai-slop.md`
- User Brief: VLEGI Space Capsule product context, #03070f / #7cc7ff palette, bilingual requirement.

## Design Tokens
- **Colors**:
  - `--bg-primary`: `#03070f` (Deep space black-blue)
  - `--bg-secondary`: `#0b121f` (Softened dark card background)
  - `--accent-primary`: `#7cc7ff` (Neon pulse blue)
  - `--accent-glow`: `rgba(124, 199, 255, 0.15)`
  - `--text-primary`: `#f8fafc` (Off-white for readability)
  - `--text-secondary`: `#94a3b8` (Muted technical labels)
  - `--border-glass`: `rgba(255, 255, 255, 0.08)`
- **Typography**:
  - `--font-header`: `'Inter', system-ui, sans-serif` (Bold, wide tracking; Noto Sans SC for Chinese)
  - `--font-mono`: `'JetBrains Mono', monospace` (Technical specs, model numbers, and navigational accents)
- **Effects**:
  - `--glass-blur`: `blur(12px) saturate(180%)`
  - `--radius-modular`: `12px` (Consistent with prefab container corners)
- **Motion**:
  - `--transition-slow`: `all 0.4s cubic-bezier(0.4, 0, 0.2, 1)`
  - `--glow-pulse`: `infinite 4s ease-in-out` (Applied to key CTA borders)

## Page Structure
- **Navigation**: Fixed glassmorphism header with language toggle (CN/EN), Product Series dropdown (A/T), and "Contact Us" CTA.
- **Home Page**:
  - `Hero Section`: Full-bleed background video of capsule assembly or resort placement. Large-type headline + primary CTA.
  - `Catalog Preview`: Horizontal scroll/grid of A-Series (Luxury/Large) and T-Series (Compact/Terrace).
  - `Technical Showcase`: Interactive technical highlights (exploded view style) of modular construction.
  - `About & Stats`: High-impact numbers (Square footage, Installation time, Wind resistance).
  - `News Feed`: Latest resort projects and technical updates.
  - `Lead Capture`: Dedicated "Book a Consultation" section.

## Component Plan
- `Navbar`: `data-component="navigation"` — Glassmorphic top bar with bilingual switcher.
- `HeroVideo`: `data-component="hero-stage"` — Autoplay muted video with technical overlay (coordinates, model type).
- `ProductCard`: `data-component="product-card"` — Glass card with neon blue hover border; shows model name and specs.
- `StatsGrid`: `data-component="impact-metrics"` — Four-column grid with animated count-ups.
- `InquiryForm`: `data-component="lead-form"` — Supabase-backed React Hook Form with validation.
- `TechnicalBadge`: `data-component="tech-tag"` — Small monospaced tags for "Aero-Grade Aluminum", "Smart Glass".

## Copy Tone
- **Voice**: Technical, Authoritative, Premium, Visionary.
- **Example Phrases (EN)**: "Architectural Precision. Modular Freedom.", "Living in the Future, Today.", "Deployable Anywhere. Designed for Everywhere."
- **Example Phrases (CN)**: "建筑精度，模块化自由。", "居于未来，始于今日。", "随处部署，无处不在的设计。"
- **Forbidden**: No generic "Welcome to our website," no "Lorem Ipsum" in news previews, avoid over-promising on delivery dates in lead forms.

## Responsive Rules
- **Mobile**: Single column layout. Catalog cards become vertically stacked with swipeable galleries. Hero text scales down to 32px. Hamburger menu for navigation.
- **Desktop**: Maximum width `1440px`. Grid layouts for products (2 or 3 per row). Hover states for all glassmorphic elements.
- **Glassmorphism**: Reduce blur strength on low-power mobile devices for performance.

## Implementation Notes
- **Framework**: React 18 + Vite.
- **Styling**: Tailwind CSS for layout; custom CSS modules for complex glassmorphism and neon pulse animations.
- **Bilingual**: Use a context-based toggle or `react-i18next` for CN/EN content strings.
- **Supabase**: 
  - Table `leads`: `name`, `email`, `phone`, `interest_model`, `message`.
  - Table `products`: `title_en`, `title_cn`, `specs_json`, `image_url`.
- **Performance**: Lazy load product images; use `.webm` for the hero video with a static `.jpg` fallback.

## Image Manifest
- `public/assets/images/hero-fallback.jpg`: High-res render of a T-Series capsule in a forest. (Source: `imageGenerate: A futuristic white space capsule house in a lush pine forest, cinematic lighting, 8k, architectural photography`)
- `public/assets/images/series-a-hero.webp`: Interior shot of a luxury modular house. (Source: `unsplash:architecture-interior-minimalist`)
- `public/assets/images/series-t-hero.webp`: Exterior shot of a compact unit on a coastal cliff. (Source: `imageGenerate: Modular prefab capsule house on a rocky cliff overlooking the ocean, sunset, futuristic design, photorealistic`)
- `public/assets/images/stats-bg.jpg`: Close up of aero-grade aluminum textures. (Source: `unsplash:brushed-metal-texture`)

## Risks / Open Questions
- **Resource Access**: Bundled `vendor/open-design/` assets were not found in the local workspace; implementation relies on inferred design system behavior based on the "Phoenix" name and user brief.
- **Hero Video**: If a high-quality video is not provided by the user, the `hero-fallback.jpg` will serve as the primary visual hook.
- **Lead Management**: Confirmation needed if Supabase Auth is required for an admin dashboard to view leads, or just public API access for submission.
