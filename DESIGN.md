# Design System Specification: Kinetic Precision

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"Kinetic Precision."**

In the saturated world of fitness apps, we move beyond the generic "card-on-grid" aesthetic. This system treats the interface as a high-performance instrument—merging the raw energy of dark-room fitness studios with the sophisticated clarity of luxury editorial design. We break the template by utilizing intentional asymmetry, where large-scale typographic metrics overlap container boundaries, and "Electric Pulse" accents guide the eye through a layered, multi-dimensional dark space. This is not just a utility; it is an immersive performance environment.

## 2. Colors & Tonal Architecture
The palette is rooted in deep obsidian tones, designed to make the neon accents feel like light sources rather than just colors.

*   **Primary Kineticism:** The `primary_container` (#00E5FF) is our "Electric Pulse." Use it sparingly for critical actions and high-intensity data visualization.
*   **The "No-Line" Rule:** To maintain a premium, seamless feel, **1px solid borders are strictly prohibited** for sectioning. Boundaries must be defined solely through background color shifts. For example, a `surface-container-low` section should sit directly on a `surface` background to create a soft, sophisticated edge.
*   **Surface Hierarchy & Nesting:** Depth is achieved through a "Physical Stack."
    *   **Level 0 (Base):** `surface` (#131313)
    *   **Level 1 (Sections):** `surface-container-low` (#1c1b1b)
    *   **Level 2 (Active Cards):** `surface-container-high` (#2a2a2a)
*   **The "Glass & Gradient" Rule:** For floating elements like navigation bars or music controllers, use Glassmorphism. Apply a 20% opacity to `surface-variant` with a heavy `backdrop-blur` (20px+).
*   **Signature Textures:** Use a subtle linear gradient—`primary` to `primary_container` at a 135-degree angle—for primary CTAs. This adds a "lithium-ion" glow that flat hex codes cannot replicate.

## 3. Typography
Our typography is a dialogue between the technical and the human.

*   **Display & Headlines (Space Grotesk):** This is our "Aggressive Tech" voice. Use `display-lg` for primary metrics (e.g., heart rate, calories). These should feel massive and authoritative. Use `headline-sm` for workout titles to ensure high-impact legibility at a glance.
*   **Body & Labels (Manrope):** This is our "High-Performance Functional" voice. Manrope provides the clean, geometric balance needed for instructions and metadata.
*   **Editorial Layout:** Don't be afraid of extreme scale. A `display-lg` number paired with a `label-sm` unit (e.g., **145** bpm) creates a sophisticated, data-rich hierarchy that feels like a premium sports watch.

## 4. Elevation & Depth
We eschew traditional drop shadows in favor of **Tonal Layering** and **Luminescent Ambient Shadows.**

*   **The Layering Principle:** Instead of lifting a card with a shadow, place a `surface-container-highest` card inside a `surface-container-low` area. The difference in tonal value creates a more "molded" and premium look.
*   **Ambient Shadows:** If a floating action button (FAB) or modal requires a shadow, it must be tinted. Use the `primary_container` color at 8% opacity with a 32px blur. This mimics the way a neon light reflects off a dark floor.
*   **The "Ghost Border" Fallback:** In rare cases where accessibility requires a container edge (e.g., input fields), use a "Ghost Border": `outline-variant` at 15% opacity. Never use 100% opaque lines.
*   **Glassmorphism:** Use semi-transparent `surface_container` layers for overlays. This ensures the "Kinetic" energy of the background (like a blurred workout video) bleeds through, making the UI feel integrated into the user's activity.

## 5. Components

### Buttons
*   **Primary:** Large, `xl` (1.5rem) rounded corners. Use the `primary_container` gradient. Typography should be `title-md` (Manrope) in `on_primary_container`.
*   **Secondary:** Ghost style. No background, `outline-variant` (20% opacity) border, with `primary` text.
*   **Tertiary:** Text-only with `label-md` uppercase styling for "See All" or "View History."

### Sleek Workout Cards
*   **Styling:** No borders. Use `surface-container-high`.
*   **Layout:** Utilize intentional white space (1.5rem padding). Metrics should be right-aligned using `headline-md` (Space Grotesk). Images should use a `lg` (1rem) corner radius.
*   **Interaction:** On tap, elevate to `surface-container-highest` and trigger a 2px `primary_container` inner-glow.

### Input Fields
*   **Styling:** Use `surface-container-lowest` for the field background to create a "recessed" look.
*   **Corners:** `md` (0.75rem) roundedness.
*   **States:** On focus, the `outline` token should transition to 40% opacity—never a harsh 100% neon blue line.

### Kinetic Progress Rings (Custom Component)
*   Instead of standard progress bars, use concentric rings. Use `surface-variant` for the track and a `primary_container` to `secondary` gradient for the active progress, adding a "glow" effect at the leading edge.

### Chips
*   **Action Chips:** `surface-container-highest` with `label-md` text. Roundedness should be `full` for a "pill" look.

## 6. Do's and Don'ts

### Do:
*   **Do** overlap typography. A large metric can bleed behind a card or title to create depth.
*   **Do** use `surface-container` shifts to separate content instead of lines.
*   **Do** use the `primary_fixed_dim` color for icons to ensure they feel energetic but don't compete with the main CTA.
*   **Do** lean into extreme "Breathability" (vertical spacing). In a high-intensity workout, the user needs space to process information.

### Don't:
*   **Don't** use pure black (#000000) or pure white (#FFFFFF). Use our defined charcoal and off-white neutrals to maintain a high-end, matte finish.
*   **Don't** use 1px dividers. If you need a separator, use a 12px gap of empty space or a subtle change in surface tier.
*   **Don't** use "default" shadows. If it's not a luminescent ambient glow, it doesn't belong in this system.
*   **Don't** overcrowd the screen. If a user is moving, they only need to see 2-3 key data points.
