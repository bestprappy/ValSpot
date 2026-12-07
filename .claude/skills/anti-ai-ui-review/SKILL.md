---
name: anti-ai-ui-review
version: "1.1"
description: "Audit and refactor interfaces that look generic, AI-generated, template-like, or visually incoherent. Detect common AI UI patterns, replace them with intentional product design, and preserve usability, accessibility, responsiveness, and the existing product brand."
---

# Anti-AI UI Review & Refactor Skill

## Use When

Use this skill when the user asks to:

- make a UI look less AI-generated
- fix a generic or template-looking website/app
- improve visual hierarchy, polish, or product personality
- remove common "AI SaaS" design clichés
- review a generated landing page, dashboard, app shell, or marketing site
- refactor React / Next.js / Tailwind / shadcn UI without changing core functionality
- make a design feel more intentional, premium, editorial, branded, or human-made

This skill is especially useful after a UI has been generated from a prompt and technically works but feels visually predictable.

---

# Core Principle

Do **not** make the UI "more designed" by adding more effects.

The goal is to make every visual decision feel **intentional, product-specific, and justified**.

Prefer:

- strong hierarchy over decoration
- real product content over filler
- clear actions over marketing language
- restrained systems over random variety
- product-specific composition over generic SaaS templates
- meaningful asymmetry over cloned cards
- real interaction states over static mockups
- crisp geometry over excessive softness
- personality through typography, layout, content, and detail — not visual noise

---

# AI UI Smells To Detect

Treat the following as warning signs. Do not automatically remove every occurrence; first decide whether it serves the product.

## 1. Gradient blobs

### Smell

Large blurry gradients, glowing blobs, auroras, or radial overlays placed behind hero sections only to make empty space look "premium".

### Fix

- remove decorative blobs that do not communicate anything
- use solid surfaces, subtle texture, real imagery, diagrams, or whitespace
- if a gradient is brand-relevant, constrain it to one clear role
- reduce opacity, spread, and number of gradient layers

### Rule

A gradient must support hierarchy, brand, or state — never just fill empty space.

---

## 2. Circle icons

### Smell

Every feature icon sits inside the same colored circle.

### Fix

- remove the circle container when the icon is already legible
- use line icons, labels, dividers, numbers, or illustrations instead
- vary icon treatment by function, not randomly

### Rule

Do not wrap icons in circles by default.

---

## 3. Purple everywhere

### Smell

Purple / violet is used as the default "AI" color across buttons, gradients, glows, icons, backgrounds, and text.

### Fix

- derive color from the actual product brand or domain
- define one primary, one neutral system, and limited semantic colors
- avoid using accent color on every component

### Rule

Color should encode brand and meaning, not "this app uses AI".

---

## 4. Floating 3D shapes

### Smell

Random spheres, glass objects, ribbons, cubes, blobs, or chrome shapes floating around the hero.

### Fix

- remove them unless the object represents the actual product or brand
- replace with product screenshots, diagrams, editorial art, or nothing

### Rule

Decorative objects require a reason to exist.

---

## 5. Identical feature cards

### Smell

Three or six cards with identical height, icon placement, title length, body copy, and hover animation.

### Fix

- group related features instead of flattening everything into cards
- use mixed layouts: list + demo + callout + metric + screenshot
- let content density determine component size
- avoid repeating the exact same component unless the information is truly equivalent

### Rule

Do not force unequal ideas into equal boxes.

---

## 6. Stock team photos

### Smell

Generic smiling office teams used to create fake credibility.

### Fix

- use real team photography when available
- otherwise use names, roles, founder notes, process photos, artifacts, or omit the section

### Rule

Never imply authenticity with obviously generic imagery.

---

## 7. Rainbow accent colors

### Smell

Every card or icon has a different pastel accent color with no semantic meaning.

### Fix

- reduce to a small intentional palette
- reserve semantic colors for status, category, or data meaning
- keep decorative variation minimal

### Rule

Variation must communicate information.

---

## 8. Fake product photos

### Smell

Generated device mockups or fake dashboards that do not match the real application.

### Fix

- show the actual product UI
- use live component previews when possible
- use accurate wireframes only when the product does not yet exist

### Rule

Never visually promise functionality the real product does not have.

---

## 9. Buzzwords

### Smell

Copy such as:

- "Unlock your potential"
- "Supercharge your workflow"
- "Revolutionize your experience"
- "Seamless, powerful, intelligent"
- "The future of X is here"

### Fix

Rewrite around:

- user action
- real outcome
- measurable benefit
- specific product behavior

### Rule

Specific beats impressive.

---

## 10. Generic testimonials

### Smell

Testimonials that could describe any software product.

### Fix

- include specific use case, before/after result, company context, or workflow detail
- remove unverifiable filler quotes
- prefer case-study evidence over praise

### Rule

A testimonial should contain information, not just approval.

---

## 11. Three-word headlines

### Smell

Short dramatic headlines created only for visual impact, for example:

- "Work. Faster. Together."
- "Simple. Smart. Powerful."
- "Build. Ship. Scale."

### Fix

Use a clear sentence that explains the product or value proposition.

### Rule

Clarity before slogan rhythm.

---

## 12. Restating FAQs

### Smell

FAQ sections repeat content already explained above without answering real objections.

### Fix

Include only questions users genuinely need answered, such as:

- pricing
- security
- migration
- compatibility
- cancellation
- setup time
- limitations

### Rule

FAQ = unresolved decision friction.

---

## 13. Bento grids

### Smell

A bento grid is used because it looks trendy, even when the information has no spatial hierarchy.

### Fix

- use bento only when card size reflects real importance or content type
- otherwise use sections, tables, lists, timelines, tabs, or comparison layouts

### Rule

Layout structure must match information structure.

---

## 14. Cookie-cutter flow

### Smell

Every landing page follows:

Hero → Logos → 3 Features → Bento → Testimonials → FAQ → CTA

### Fix

Choose sections based on what the user must understand before taking action.

Possible alternatives:

- Hero → Product demo → How it works → Proof → CTA
- Hero → Problem → Workflow → Comparison → Pricing
- Hero → Interactive example → Use cases → Security → CTA
- Dashboard-first product tour with minimal marketing copy

### Rule

The page narrative should follow the buying or usage decision, not a template.

---

## 15. Emojis

### Smell

Emojis are used as feature icons or UI decoration in a professional product without brand reason.

### Fix

- use a consistent icon system
- use typography or illustrations where appropriate
- keep emoji only when it matches the product voice

### Rule

Emoji is a tone choice, not a default icon library.

---

## 16. Vague CTAs

### Smell

Buttons like:

- Get Started
- Learn More
- Explore
- Continue
- Try It

when the result of clicking is unclear.

### Fix

Use explicit actions:

- Create workspace
- Generate meal plan
- View live demo
- Compare plans
- Import CSV
- Start 14-day trial
- Book a demo

### Rule

The user should know what happens after clicking.

---

## 17. Dead links

### Smell

Buttons, navbar items, cards, footer links, or anchors look interactive but do nothing.

### Fix

- connect every interactive element to a real destination or action
- remove placeholder links
- use disabled states only when justified and explained

### Rule

No fake interactivity.

---

## 18. Soft corner radius everywhere

### Smell

Every surface uses large rounded corners: cards, buttons, images, modals, inputs, badges, tables, and entire page sections.

### Fix

- define a deliberate radius scale
- use square or low-radius surfaces where structure matters
- reserve stronger rounding for selected component types

Suggested baseline:

- inputs/buttons: 6–10px
- cards/panels: 8–16px
- badges/pills: full radius only when the pill shape has meaning

### Rule

Radius is part of visual language, not decoration applied globally.

---

## 19. No personality

### Smell

The UI is polished but could belong to any startup.

### Fix

Build personality through:

- distinctive type scale
- product-specific copy
- deliberate spacing rhythm
- recognizable color logic
- unusual but usable composition
- custom empty states
- domain-specific illustrations or data views
- memorable interaction detail
- real screenshots/content
- consistent voice

### Rule

Brand personality should survive even if the logo is hidden.

---

# Additional AI UI Patterns To Check

Also inspect for:

- excessive glassmorphism
- every section centered
- huge hero text with little information
- too many badges above headings
- overuse of `text-muted-foreground`
- low-contrast gray-on-gray design
- default shadcn components left almost unchanged
- every card using the same shadow
- excessive `backdrop-blur`
- needless animated gradients
- random motion on hover
- "AI sparkle" icons everywhere
- oversized empty whitespace that harms information density
- fake metrics like `99.9%`, `10x`, or `50K+` without evidence
- placeholder avatars
- lorem-ipsum-like marketing copy
- too many pills/chips
- icon + heading + paragraph repeated endlessly
- components that look clickable but are not
- animations that delay content or navigation
- layout that looks good only at 1440px

---

# Review Workflow

Follow this order.

## Step 1 — Understand the product

Before changing the design, identify:

- what the product does
- primary user
- primary task
- primary CTA
- secondary actions
- most important information on the page
- current brand or theme

Do not redesign the UI before understanding its purpose.

---

## Step 2 — Audit the current UI

Inspect:

1. information hierarchy
2. page narrative
3. typography
4. color system
5. spacing rhythm
6. component repetition
7. icon usage
8. imagery
9. borders/radii/shadows
10. interaction states
11. responsive behavior
12. accessibility
13. copy quality
14. dead or fake interactions
15. the AI UI smells in this skill

For each issue, record:

- severity: High / Medium / Low
- exact location/component
- why it feels generic or harms usability
- proposed fix

---

## Step 3 — Define a visual direction

Before coding, choose a concise design direction in 3–5 traits.

Example:

> Editorial, technical, dense, precise, understated.

or:

> Friendly, tactile, compact, warm, utility-first.

Use this direction to judge every design choice.

---

## Step 4 — Fix structure before styling

Prioritize in this order:

1. content and page flow
2. hierarchy
3. layout
4. component structure
5. typography
6. spacing
7. color
8. borders/radii/shadows
9. imagery
10. motion

Do not try to solve a weak layout with gradients or animations.

---

## Step 5 — Refactor repeated patterns

When the same pattern appears 3+ times, ask:

- are these items really equivalent?
- should they be grouped?
- can one be demonstrated visually?
- can one become a table, comparison, timeline, or live preview?
- does repetition make the page feel generated?

Reduce repetition before adding variety.

---

## Step 6 — Repair interactions

Verify all interactive elements:

- nav links
- buttons
- tabs
- accordions
- form controls
- cards
- dropdowns
- dialogs
- footer links
- mobile menu

Nothing should be visually interactive without behavior.

---

## Step 7 — Validate responsive behavior

Check at minimum:

- 360px mobile
- 768px tablet
- 1024px laptop
- 1440px desktop

Avoid simply stacking every desktop component on mobile.

Re-prioritize content for smaller screens.

---

## Step 8 — Accessibility pass

Verify:

- WCAG-friendly contrast
- visible keyboard focus
- semantic HTML
- correct button vs link usage
- labels for form controls
- useful alt text
- reduced-motion support
- touch targets around 44px where practical
- no meaning communicated by color alone

---

# Implementation Rules

## When using Tailwind

Prefer reusable design tokens over one-off arbitrary values.

Avoid excessive classes such as:

```txt
rounded-3xl
shadow-2xl
backdrop-blur-xl
bg-gradient-to-br
from-purple-500
via-fuchsia-500
to-cyan-400
```

unless the visual direction specifically requires them.

Create a restrained token system for:

- spacing
- type scale
- radii
- border colors
- surface colors
- accent colors
- shadows

---

## When using shadcn/ui

Treat shadcn as a primitive library, not the finished design.

Do not leave every component at default styling.

Customize:

- radius system
- typography
- density
- border hierarchy
- focus states
- button hierarchy
- card usage
- form spacing

Prefer composing primitives into product-specific components.

---

## When using React / Next.js

- preserve existing business logic unless redesign requires structural change
- do not break routing, server actions, forms, authentication, or data fetching
- separate presentation refactors from behavior changes when possible
- keep components cohesive; do not create dozens of tiny abstractions only for styling
- remove unused decorative dependencies after refactoring

---

# Copywriting Rules

Replace generic marketing copy with specific product language.

## Bad

> Unlock the power of AI to transform your workflow.

## Better

> Upload your monthly CSV and get a categorized expense report in under a minute.

## Bad CTA

> Get Started

## Better CTA

> Upload first CSV

## Bad social proof

> "This product changed everything for our team."

## Better social proof

> "We replaced a 3-hour Monday reporting process with a 20-minute review."

Never invent metrics, customers, testimonials, awards, or usage numbers.

---

# Visual System Guidelines

Use these as defaults, not hard rules.

## Typography

- limit display styles
- create obvious heading/body contrast
- avoid making every heading bold and oversized
- use readable line lengths
- do not center long paragraphs
- preserve hierarchy with size, weight, spacing, and placement

## Color

- one dominant neutral system
- one primary accent
- semantic colors only when needed
- avoid making every section a different tinted background

---

# Color Placement Intelligence

Use this section when a UI is technically consistent but feels flat, monochrome, lifeless, or overly dependent on one brand color.

The goal is **not to add more colors everywhere**. The goal is to distribute color where it improves hierarchy, grouping, meaning, personality, and visual energy.

## Core Principle

Do not ask only:

> What is the primary color?

Also ask:

> Where does the eye need a cue, a break, a category signal, or a moment of visual reward?

A good interface can use one brand color while still feeling rich through:

- tinted surfaces
- colored imagery
- semantic status colors
- category accents
- local highlights
- subtle warm/cool neutral shifts
- small emphasis details

Color should be **distributed by role**, not sprayed across the page.

---

## Detect the Flat Monochrome Problem

Flag the UI when most of these are true:

- 80%+ of the interface is white/black/gray plus one primary color
- the primary color is reused for borders, buttons, icons, active states, links, and highlights
- every card uses the same background and border
- all metadata uses the same muted gray
- there are no tinted section surfaces
- no visual distinction exists between categories, states, or content types
- every interactive element competes with the primary CTA
- the page depends on one bright outline or glow to feel branded
- removing the primary color makes the whole UI visually collapse

### Example diagnosis

A dark card that uses cyan for the outer border, selected state, icon, and emphasis is consistent but visually one-note.

A richer interface may still have one primary accent, but add:

- warm neutral panels
- faint category tints
- small semantic colors
- image-led color
- different emphasis levels

without turning into a rainbow UI.

---

# Color Roles

Before changing individual components, assign colors to roles.

## 1. Primary brand color

Use for the highest-value actions and strongest brand moments.

Good places:

- primary CTA
- active navigation state
- selected control
- key progress indicator
- one or two branded emphasis moments

Do **not** automatically use it for:

- every border
- every icon
- every link
- every badge
- every card hover
- every chart series

### Rule

If everything is primary, nothing is primary.

---

## 2. Secondary accent colors

Allow 2–4 supporting hues when they have a clear role. These should usually be lower saturation than the primary.

Use for:

- category labels
- small chips
- contextual highlights
- secondary data series
- subtle section accents
- small illustration details

Examples:

- travel: coral, sky, sage, lavender
- finance: teal, amber, blue, muted red
- developer tool: cyan, indigo, green, amber

### Rule

Secondary accents should support the composition, not compete with the CTA.

---

## 3. Semantic colors

Reserve semantic colors for meaning:

- green = success / positive / available
- amber = warning / pending / attention
- red = destructive / error / critical
- blue = informational / neutral status when appropriate

Do not use semantic colors decoratively if they may confuse users.

---

## 4. Surface tints

This is one of the best ways to make a UI feel more alive without adding visual noise.

Instead of every section using pure white or pure dark gray, use very subtle tinted surfaces.

Examples:

- warm off-white instead of pure white
- cool slate panel behind technical data
- 3–8% orange tint behind travel planning content
- 3–8% blue tint behind information panels
- 3–8% green tint behind completed/safe states

The tint should often be barely noticeable in isolation but visible when compared with the surrounding surface.

### Rule

Use low saturation + low contrast for large areas. Save strong saturation for small areas.

---

## 5. Content-led color

Let real content provide color before adding decorative UI color.

Prefer:

- destination photography
- product imagery
- user avatars
- charts
- maps
- illustrations
- media thumbnails

over adding colored rectangles only to make the page feel less empty.

### Rule

If the content is already colorful, keep surrounding UI quieter.

---

# Color Placement Heuristics

When deciding **where** to add color, inspect the page in this order.

## A. Primary action

Make the main action the strongest controlled color event.

Ask:

- What is the single most important action on this screen?
- Is another component using equal or stronger color without being equally important?

If yes, reduce the competing color.

---

## B. Navigation and current location

Use a subtle accent or tinted background to show where the user is.

Prefer:

- a soft selected row
- a small colored indicator
- icon + label color shift

over a full bright fill unless the navigation style calls for it.

---

## C. Section separation

If several sections visually merge together, do not immediately add borders everywhere.

Try one of:

- faint tinted surface
- warm/cool neutral shift
- colored section label
- small accent line
- image-led break

### Rule

Large areas = subtle color. Small areas = stronger color.

---

## D. Categories and content types

Use small recurring accent families for content categories when this helps scanning.

Example:

- Shopping → lavender tint
- Culture → peach tint
- Nature → sage tint
- Transport → sky tint

Keep the mapping consistent across the product.

Do not assign a new random color to every card.

---

## E. Status and feedback

Use semantic color where the user must understand state quickly.

Examples:

- available
- delayed
- completed
- failed
- selected
- expiring

Keep status colors localized. A success state should not tint the entire page green unless the whole page represents success.

---

## F. Repetitive neutral zones

When a page contains many gray/white cards with similar density, add visual rhythm using **one** of these before changing the whole palette:

- one featured card with a soft tint
- category chips
- colored thumbnail/image
- colored numeric badge
- subtle icon accent
- one warm panel among cool neutrals

Do not color all six things at once.

---

# Saturation Ladder

Use saturation according to visual area.

## Strong color: 100–70% intensity

Use sparingly for:

- primary CTA
- selected state
- tiny key indicators
- high-priority data

## Medium color: 40–20% intensity

Use for:

- badges
- small icons
- secondary accents
- charts
- callouts

## Tint: roughly 12–3% intensity

Use for:

- card backgrounds
- section backgrounds
- selected navigation row
- category surfaces
- hover/focus surface changes

### Rule

The larger the colored area, the less saturated it should usually be.

---

# Color Budget

Before adding colors, create a rough budget:

- neutrals: 70–85% of the interface
- primary brand color: 5–10%
- secondary accents combined: 5–10%
- semantic/status colors: only where required

These are composition heuristics, not strict mathematical ratios.

If the primary color visually occupies more area than the content, reduce it.

---

# Subtle Color Recipe

When the user says the interface feels "dead", "too black and white", "only one color", or "needs more life", do not immediately change the brand palette.

Apply this sequence:

1. Keep the existing primary color.
2. Add one warm or cool neutral surface variation.
3. Introduce 2–3 low-saturation supporting accents.
4. Assign those accents to specific categories or content roles.
5. Add semantic colors only to actual statuses.
6. Let photography/illustration provide larger colorful areas.
7. Reduce primary-color borders and outlines that are doing too much work.
8. Re-check CTA hierarchy.

---

# Before / After Reasoning Pattern

When auditing a screen, describe color changes like this:

### Bad reasoning

> The design is boring, so add orange, green, purple, and blue.

### Good reasoning

> The primary cyan is currently used for the card border, selected state, iconography, and key emphasis, so every interaction has the same visual weight. Keep cyan for selection and the main action, neutralize most borders, introduce a faint cool-blue surface behind technical specifications, use green only for confirmed/usable states, and allow product imagery to carry most of the remaining color.

---

# Context-Aware Color Decisions

Infer color treatment from the product domain instead of applying the same palette to every project.

## Travel / lifestyle

Usually benefits from:

- warmer neutrals
- image-led color
- small friendly accent palette
- category tints
- slightly more visual variety

## Automotive / technical dashboard

Usually benefits from:

- restrained dark or neutral base
- strong primary color used selectively
- cool technical surface tints
- semantic status color
- product image as a major color source
- less decorative multi-color usage

## Finance / enterprise

Usually benefits from:

- quieter neutral system
- controlled semantic colors
- minimal decorative color
- careful contrast hierarchy

## Creative / social product

Can tolerate:

- broader accent palette
- richer category colors
- expressive media
- more playful local highlights

### Rule

Do not force the same color richness on every domain. "Alive" does not mean "colorful everywhere."

---

# Anti-Patterns

Do not fix a flat UI by:

- giving every card a different background color
- adding rainbow icon circles
- changing every section background
- turning all metadata into colored text
- using status colors decoratively
- using saturated colors on large surfaces
- adding gradients as a substitute for hierarchy
- coloring every border
- making secondary actions as bright as the primary CTA
- introducing colors with no repeatable role

---

# Color Audit Output

When reviewing a UI, include a short color plan with these fields:

```txt
Primary: [color + role]
Secondary accents: [2–4 colors + roles]
Semantic: [success / warning / error / info]
Base surfaces: [page / panel / elevated]
Tinted surfaces: [where and why]
Content-led color: [images / charts / avatars / maps]
Primary-color overuse to remove: [components]
Colorless areas that need hierarchy: [components]
```

Then specify exact components to change.

Example:

```txt
Primary: cyan — primary CTA, selected state only
Secondary: muted blue — technical info tint; muted amber — charging/power context
Semantic: green — compatible/confirmed; red — destructive only
Base surfaces: charcoal page, slightly lighter panel
Tinted surfaces: specs row gets a 4–6% blue tint
Content-led color: vehicle image remains the largest colorful element
Remove cyan from: outer card border, trash hover, generic dividers
Add color to: selected plug type, confirmed battery-estimate status, one small energy badge
```

---

# Color Quality Check

Before finishing, verify:

- the primary CTA is still the strongest action
- color has repeatable roles
- large surfaces use subtle color
- small surfaces can use stronger color
- semantic colors retain their meaning
- secondary colors do not feel random
- the UI still works in grayscale because hierarchy is not color-only
- contrast remains accessible
- the screen feels richer without becoming noisier
- hiding the logo does not make the color system feel generic

## Borders

Use borders to create structure before reaching for shadows.

## Shadows

Use sparingly and consistently.

Avoid every card floating independently.

## Radius

Use 2–4 radius tokens max.

## Motion

Motion must explain:

- state change
- spatial relationship
- hierarchy
- feedback

Remove movement that exists only to make the page feel "alive".

---

# High-Impact Fix Order

When time is limited, fix these first:

1. vague hero message
2. unclear primary CTA
3. generic page flow
4. repeated identical cards
5. fake/dead interactions
6. excessive gradients/glows
7. random accent colors
8. oversized border radii
9. default component-library look
10. weak product-specific personality

---

# Output Format For Reviews

When reviewing without directly editing code, respond in this structure:

## Design Direction

One short paragraph describing the target visual direction.

## Top Issues

For each issue:

**[Severity] Component / Section**  
Problem: ...  
Why it feels generic: ...  
Fix: ...

## Recommended Structural Changes

Explain layout/page-flow changes before decorative changes.

## Visual System Changes

State specific typography, color, radius, border, shadow, spacing, and icon changes.

## Interaction Fixes

List dead links, unclear CTAs, hover/focus issues, or fake controls.

## Implementation Plan

Provide the smallest safe sequence of code changes.

---

# Output Format When Editing Code

When you have access to the codebase:

1. inspect existing design tokens and shared components first
2. identify the smallest set of files that control the visual system
3. fix shared primitives before page-specific overrides
4. implement high-impact structural fixes
5. replace generic copy only when context is sufficient
6. preserve working functionality
7. run lint/typecheck/tests if available
8. summarize exactly what changed

Do not rewrite the whole application unless the current structure prevents a clean refactor.

---

# Definition of Done

A refactor is complete when:

- the product purpose is understandable within seconds
- the primary action is obvious
- the page no longer follows a generic AI/SaaS template by default
- repeated card patterns have been reduced or justified
- decorative effects have a clear purpose
- the color system feels deliberate
- component radius, borders, and shadows are consistent
- the UI contains product-specific content or visuals
- no fake links or controls remain
- mobile layouts are intentionally composed
- keyboard/focus states work
- the UI still functions correctly
- the visual identity would remain recognizable without the logo

---

# Final Quality Test

Before finishing, ask:

> If I replaced the logo and company name, could this exact interface belong to 100 other AI startups?

If the answer is yes, the design still needs more product-specific decisions.
