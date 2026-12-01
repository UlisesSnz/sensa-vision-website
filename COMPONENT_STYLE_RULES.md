# Component Style Rules

Reference guide for building new UI block components. Extracted from auditing
all existing components in the project to ensure visual consistency.

---

## 1. Section Container

Every block component wraps its content in `<SectionContainer>`:

```tsx
<SectionContainer color={color} padding={padding}>
  <div className="...">{children}</div>
</SectionContainer>
```

- `color` comes from `stegaClean(colorVariant)` — applies `bg-${color}` 
- `padding` is `{ top: boolean, bottom: boolean }`:
  - top → `pt-16 xl:pt-20`
  - bottom → `pb-16 xl:pb-20`
- In page blocks, missing, `null`, and `false` mean the standard edge padding is
  disabled. Only an explicit `true` enables the 64/80 px token.
- A CTA-less `SectionHeader` followed immediately by a compatible content block
  with the same normalized background gets a 24 px compact join when both
  adjoining padding switches are disabled. CTA headers, color changes, Heroes,
  Footer, and consecutive headers do not opt into that rule.
- Content-owned spacing must not compound a container-owned edge. In particular,
  a text-only Split Row removes its first/last internal 24 px inset whenever its
  own or the preceding section edge already supplies compact or standard spacing.
- The container adds `.container` which handles max-width + horizontal padding

The shared footer reuses `section-padding` in Site Settings (`footerPadding`).
Its compact spacing is internal to the full-width `<footer>` background:
top uses `pt-8 xl:pt-12` (32/48px), bottom uses `pb-5` (20px).
Missing/null values default to enabled; explicit `false` disables only that side.
New Site Settings initialize both switches to `true`. Existing documents need no
migration, but unset switches must be set explicitly to override those defaults.
SiteShell passes the locale's settings through the existing live query in both
published and draft mode. The standalone 404 footer uses the same defaults.

---

## 2. Typography

### Tag Line
Always the same class string:
```
text-base font-semibold font-pixel tracking-wide uppercase text-muted-foreground mb-4
```
Rendered as a `<span className="block ...">`; apply `mb-4` only when another
text element follows it inside the same block, never as trailing section space.

### Titles
- `h1`: used only in Hero. Class: `mt-4 font-bold leading-[1.1]`
- `h2`: section-level titles. Class: `text-3xl md:text-5xl`; add `mb-4` only
  before a description in the same block.
- `h3`: sub-section titles (split-column, grids). Class: `mb-4 font-semibold`

### Body Text (PortableText)
- Wrap with `<PortableTextRenderer value={body} />`
- **Do NOT** add `text-lg` or `text-muted-foreground` to the wrapper—those
  classes override PortableText's own heading/list styles and flatten visual
  hierarchy.
- If you need to tint body text, wrap in a container that only sets color
  on `<p>` elements, not on headings or lists.

### Description (plain text)
```
text-muted-foreground text-lg leading-relaxed whitespace-pre-line
```
Used on each `section-header` description paragraph, inside a `space-y-4` wrapper.
Descriptions remain plain text:

- One or more blank lines separate paragraphs, including lines with spaces or tabs.
- A single line break stays within its paragraph and renders as a line break.
- Windows (`\r\n`) and carriage-return (`\r`) line endings normalize to `\n`.
- Trim outer whitespace and omit empty paragraphs and empty description wrappers.
- Render text through React; do not interpret HTML.
- Use `vercelStegaSplit()` to normalize the visible text separately from Sanity's
  invisible edit annotations, then append those annotations to every paragraph.

---

## 3. Color on Primary Background

When the section uses `colorVariant === "primary"` (dark bg), flip text:
```tsx
<div className={cn(color === "primary" ? "text-background" : undefined)}>
```
Apply this on the wrapper that contains headings and body text.

---

## 4. Layout Patterns

### Horizontal (side-by-side: left/right)
```
grid grid-cols-1 lg:grid-cols-2
```
- **NO gap on the grid** — the text column's padding handles all spacing
- **Media column**: full width, responsive height
- **Text column**: `px-4 py-6 lg:px-16 xl:px-20 flex flex-col justify-center`.
  Its outer `py-6` is a fallback only when the section has no top/bottom edge
  spacing; do not stack it with a SectionContainer token.
- This matches `split-column` exactly

### Vertical (stacked: top/bottom)
```
grid grid-cols-1 gap-6
```
- Gap `gap-6` (1.5rem) between stacked elements
- Content constrained: `max-w-[48rem] mx-auto` for text-heavy blocks
- Media constrained: `max-w-4xl mx-auto` when standalone

### Alignment
- `items-center` on the grid for horizontal layouts (vertical centering)
- `text-center mx-auto` for centered/narrow content

---

## 5. Spacing Tokens

| Token    | Value  | Use Case                       |
|----------|--------|--------------------------------|
| `gap-4`  | 1rem   | Buttons, form elements         |
| `gap-6`  | 1.5rem | Grid rows, section gaps        |
| `gap-10` | 2.5rem | Hero grid                      |
| `gap-16` | 4rem   | XL split-row gaps              |
| `mb-4`   | 1rem   | After tagLine, after title     |
| `mt-2`   | 0.5rem | Standalone horizontal Split Row button |
| `mt-4`   | 1rem   | Horizontal Split Row button after text |
| `mt-6`   | 1.5rem | Body after title (hero)        |
| `mt-10`  | 2.5rem | Default ActionLinks top margin |

Horizontal Hero 1 and Hero 2 use a 2rem gap between the body and action group.
The body trims its final block's bottom margin when an action group follows.

---

## 6. Image / Media Styling

- Editorial media containers (Split Row, Video, and Lottie) use
  `rounded-2xl overflow-hidden` (16 px); direct Portable Text images use
  `rounded-2xl`.
- Editorial card shells (Grid and Post) use `rounded-3xl`; their nested media
  stays at `rounded-2xl`. Compact card shells, such as pricing, may use
  `rounded-2xl`.
- Compact controls and structural UI may use the base `rounded-lg` or smaller
  radii. Device or product-screen mockups retain the radius of the depicted UI.
- Images: `object-cover` + responsive height classes
- Exception: `GridCard` shows the complete original asset with `object-contain`,
  `w-full h-auto`, and intrinsic `width`/`height`; do not add fixed heights or `fill`.
  Use valid asset metadata dimensions, then dimensions from the Sanity asset ID,
  with an 800 × 800 fallback (also used for the static placeholder).
  `GridRow` supplies `imageSizes` for its container width, card padding/borders,
  and two, three, or four columns from `lg`; below `lg`, cards use one column.
  Standalone cards default to `100vw`. Different image ratios may have different
  heights; preserve their original proportions rather than cropping them.
- Quality: `quality={100}`
- Placeholder: `placeholder="blur"` with `blurDataURL` when lqip available

---

## 7. Responsive Breakpoints

| Breakpoint | Width  | Typical Change                       |
|------------|--------|--------------------------------------|
| sm         | 640px  | Image heights increase               |
| md         | 768px  | Font sizes increase, some grid cols  |
| lg         | 1024px | Grid switches to multi-column        |
| xl         | 1280px | Padding increases, gaps widen        |

---

## 8. Max-Width Constraints

| Value              | Use Case                             |
|--------------------|--------------------------------------|
| `max-w-[48rem]`    | Narrow text sections, timelines      |
| `max-w-[35rem]`    | Single carousel image                |
| `max-w-3xl`        | Centered body text (48rem)           |
| `max-w-4xl`        | Centered media (56rem)               |

---

## 9. Component Skeleton

```tsx
import { cn } from "@/lib/utils";
import SectionContainer, {
  ISectionContainer,
  ISectionPadding,
} from "@/components/ui/section-container";
import PortableTextRenderer from "@/components/portable-text-renderer";
import { stegaClean } from "next-sanity";

export default function MyComponent({
  padding,
  colorVariant,
  body,
  // ... other props
}: Partial<{
  padding: ISectionPadding;
  colorVariant: ISectionContainer["color"];
  body: any;
}>) {
  const color = stegaClean(colorVariant);

  return (
    <SectionContainer color={color} padding={padding}>
      <div className={cn(color === "primary" ? "text-background" : undefined)}>
        {body && <PortableTextRenderer value={body} />}
      </div>
    </SectionContainer>
  );
}
```

---

## 10. Anti-Patterns (Do NOT)

- **Do NOT** duplicate tagLine/title fields—use `section-header` block above
- **Do NOT** wrap PortableText in `text-lg text-muted-foreground`—it kills
  heading/list hierarchy inside the rich text
- **Do NOT** use arbitrary max-widths—stick to `48rem`, `3xl`, `4xl`
- **Do NOT** add `gap` to horizontal (side-by-side) grids—the text padding
  handles spacing (matching `split-column` pattern)
- **Do NOT** skip `stegaClean()` on any Sanity string field
