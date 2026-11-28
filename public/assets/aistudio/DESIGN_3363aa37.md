---
name: ColdSpace Telemetry Grid
colors:
  surface: '#f9f9ff'
  surface-dim: '#cfdaf2'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eeff'
  surface-container-high: '#dee8ff'
  surface-container-highest: '#d8e3fb'
  on-surface: '#111c2d'
  on-surface-variant: '#43474d'
  inverse-surface: '#263143'
  inverse-on-surface: '#ecf1ff'
  outline: '#74777e'
  outline-variant: '#c4c6ce'
  surface-tint: '#4a607c'
  primary: '#00162e'
  on-primary: '#ffffff'
  primary-container: '#142b45'
  on-primary-container: '#7d93b2'
  inverse-primary: '#b2c8e9'
  secondary: '#00668a'
  on-secondary: '#ffffff'
  secondary-container: '#40c2fd'
  on-secondary-container: '#004d6a'
  tertiary: '#001917'
  on-tertiary: '#ffffff'
  tertiary-container: '#00302c'
  on-tertiary-container: '#479f96'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d3e4ff'
  primary-fixed-dim: '#b2c8e9'
  on-primary-fixed: '#031c36'
  on-primary-fixed-variant: '#334863'
  secondary-fixed: '#c4e7ff'
  secondary-fixed-dim: '#7bd0ff'
  on-secondary-fixed: '#001e2c'
  on-secondary-fixed-variant: '#004c69'
  tertiary-fixed: '#9cf2e8'
  tertiary-fixed-dim: '#80d5cb'
  on-tertiary-fixed: '#00201d'
  on-tertiary-fixed-variant: '#00504a'
  background: '#f9f9ff'
  on-background: '#111c2d'
  surface-variant: '#d8e3fb'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 3rem
    fontWeight: '700'
    lineHeight: 3.5rem
    letterSpacing: -0.03em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 2.25rem
    fontWeight: '700'
    lineHeight: 2.75rem
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.75rem
    fontWeight: '700'
    lineHeight: 2.25rem
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.5rem
    fontWeight: '600'
    lineHeight: 2rem
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.25rem
    fontWeight: '600'
    lineHeight: 1.75rem
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 1.125rem
    fontWeight: '400'
    lineHeight: 1.75rem
    letterSpacing: -0.005em
  body-md:
    fontFamily: Inter
    fontSize: 0.9375rem
    fontWeight: '400'
    lineHeight: 1.5rem
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 0.8125rem
    fontWeight: '400'
    lineHeight: 1.25rem
    letterSpacing: 0.005em
  label-md:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: '500'
    lineHeight: 1.25rem
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: '600'
    lineHeight: 1rem
    letterSpacing: 0.02em
  telemetry-metric:
    fontFamily: Inter
    fontSize: 1.5rem
    fontWeight: '700'
    lineHeight: 1.75rem
    letterSpacing: -0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

The design system establishes a high-precision, investor-grade enterprise aesthetic built for Bangladesh’s smart cold-chain ecosystem. The design language marries industrial IoT telemetry with sleek B2B supply-chain workflows. It projects operational permanence, thermal reliability, and agricultural vibrancy—countering the chaos of legacy perishable transit with clinical clarity, automated precision, and crystalline data density.

The style unites **Modern Corporate** structure with **Precision Telemetry Glasswork**. Dense operational interfaces rely on micro-borders, crystalline atmospheric blues, high-contrast thermal states, and crisp sensor visualizations. The visual tone remains calm, technical, and dependable, conveying absolute cold-chain integrity across warehouse aggregations, multi-temperature transit vans, and rural farmer-aggregation hubs.

## Colors

The palette balances structural maritime depth against crisp cryogenic luminescence and agricultural freshness:

- **Primary (`#142B45`) Deep Navy:** Anchors foundational navigational frames, deep metrics bars, high-level headers, and high-impact enterprise surfaces.
- **Secondary (`#38BDF8`) Ice Blue:** Serves as the primary operational accent, kinetic highlight, active tab indicator, and cryogenic telemetry marker (e.g., active chilling nodes, frozen alerts).
- **Tertiary (`#0F766E`) Fresh Teal:** Signifies agricultural lifecycle metrics, harvest preservation indicators, sustainability indices, and verified capacity states.
- **Neutral (`#1E293B`) Slate:** Governs high-contrast data display, dense tables, and typographic hierarchies.

### Contextual Thermal & Status Mapping
- **Deep Freeze Sub-Zero (-18°C and below):** Base `#0284C7` (Sky Blue) with `#E0F2FE` tint surfaces.
- **Chilled Preservation (2°C – 8°C):** Base `#0F766E` (Fresh Teal) with `#CCFBF1` tint surfaces.
- **Ambient Controlled (15°C – 22°C):** Base `#D97706` (Amber Alert) with `#FEF3C7` tint surfaces.
- **Critical Excursion / Spoilage Hazard:** Base `#DC2626` (Thermal Break Crimson) with `#FEE2E2` tint surfaces.
- **Surface Canvas:** `#F4F8FB` operates as the primary cool-gray backdrop, preserving eye comfort under continuous control-room shifts.

## Typography

The typographic system leverages **Plus Jakarta Sans** for prominent, high-trust architectural headlines, pairing it with **Inter** for ultra-legible UI controls, data grids, and sensor readouts. 

For all numeric payloads—such as metric units (°C, RH%, Metric Tons, and BDT currency balances)—enable CSS tabular figures (`font-variant-numeric: tabular-nums`) to guarantee stable baseline alignment across live real-time streams. Sensor badges enforce uppercase formatting with widened letter spacing (`letterSpacing: 0.04em`) to ensure instant legibility under high-glare ambient field conditions.

## Layout & Spacing

The layout is anchored by a structured 12-column responsive fluid grid designed to display large dashboards, complex sensor tables, and geographic booking maps:

- **Desktop (1280px+):** 12 columns, 1.5rem gutters, and 2rem outer margins. Top navigation with an operational telemetry strip docked below or fixed left rail.
- **Tablet (768px – 1279px):** 8 columns, 1rem gutters, and 1.5rem outer canvas margins. Multi-column cards compress to two columns; sensor data clusters convert to responsive grid tiles.
- **Mobile (< 768px):** 4 columns, 1rem gutters, and 1rem canvas margins. Complex tables shift to swipeable cards with bottom-anchored action sheets for booking logistics and thermal telemetry checks.

Component-level padding relies strictly on the `space-*` scale to maintain rhythm across data chips, sensor cards, and modal sheets.

## Elevation & Depth

Visual hierarchy uses a refined layered scheme that pairs subtle structural borders with ambient, cold-tinted shadows:

- **Base Canvas:** `#F4F8FB` sits flat with zero elevation.
- **Surface Tier 1 (Cards, Sensor Panels):** `#FFFFFF` framed by a 1px border of `#E2E8F0` and elevated with an ambient tech shadow: `0 1px 3px 0 rgba(20, 43, 69, 0.04), 0 4px 12px -2px rgba(20, 43, 69, 0.05)`.
- **Surface Tier 2 (Interactive Flyouts, Booking Selectors):** `#FFFFFF` paired with an accent border: `0 10px 25px -5px rgba(20, 43, 69, 0.08), 0 8px 10px -6px rgba(20, 43, 69, 0.04)`.
- **Surface Tier 3 (Modals, Simulation Overlays):** `#FFFFFF` with a crisp `#CBD5E1` boundary edge and deep shadow: `0 20px 35px -10px rgba(20, 43, 69, 0.16)`.
- **Thermal Glass (Telemetry Heads-Up Display):** `rgba(20, 43, 69, 0.85)` background with 12px backdrop blur and a `1px solid rgba(56, 189, 248, 0.2)` highlight border.

## Shapes

The design system uses a balanced curvature language (Level 2: Rounded). Standard UI containers and interactive inputs feature an 8px (`0.5rem`) corner radius. Larger operational cards, summary boards, and modular data containers scale up to a 16px (`1rem`) radius (`rounded-lg`), while floating dialogs and booking drawers adopt 24px (`1.5rem`) corner rounding (`rounded-xl`). 

Status indicator badges and cryogenic telemetry chips use full pill shapes (`rounded-full`) to immediately contrast status signifiers against structural, rectilinearly aligned data cards.

## Components

### Buttons
- **Primary:** Deep Navy background (`#142B45`), text `#FFFFFF`, subtle inset border highlighting the top edge. Hover state: `#1E3A5F` with Ice Blue edge glow.
- **Secondary / Action Accent:** Ice Blue (`#38BDF8`), text `#142B45`, bold weight. Hover: brightness elevated with soft Ice Blue drop shadow.
- **Outline / Ghost:** 1px border (`#E2E8F0`), background `#FFFFFF`, text `#142B45`. Hover: background `#F8FAFC`, border `#CBD5E1`.

### Capacity & Telemetry Badges
- Pill-shaped components with a 1px border.
- **Frozen Badge:** Background `rgba(56, 189, 248, 0.1)`, text `#0284C7`, border `rgba(56, 189, 248, 0.3)`. Prefix: Snowflake glyph or thermal dot.
- **Chilled Badge:** Background `rgba(15, 118, 110, 0.1)`, text `#0F766E`, border `rgba(15, 118, 110, 0.25)`.
- **Occupancy Meter:** Micro horizontal progress bar inside badge displaying metric tons available vs. utilized.

### Cards & Telemetry Tiles
- Built on `#FFFFFF` with a 1px border of `#E2E8F0` and `rounded-lg` (16px).
- Internal layout split into an operational header, prominent numeric sensor readout (`tabular-nums`), secondary trend delta (sparkline or ±% indicator), and a contextual footer displaying regional hubs (e.g., Bogura, Rajshahi, Mymensingh Hubs).

### Input Fields & Selectors
- Background `#FFFFFF`, 1px border `#CBD5E1`, text `#1E293B`, placeholder `#94A3B8`.
- Focus state: Border shifts to Ice Blue (`#38BDF8`) with a matching 3px outer glow ring (`rgba(56, 189, 248, 0.15)`).

### Interactive Tabs & Simulation Switches
- Segmented container styled with `#F1F5F9` background and 6px inner padding.
- Active tab features a clean `#FFFFFF` elevation plate, text `#142B45`, and a subtle bottom accent bar in Ice Blue.
- **Simulation Banner:** Top-docked alert strip in `#142B45` with `#38BDF8` dynamic pulsing dot, highlighting real-time IoT node connectivity or fallback simulation modes.

### Checkboxes & Radios
- Square checkbox (4px radius) or circular radio.
- Inactive: `#FFFFFF` with `#CBD5E1` border. Active: Deep Navy (`#142B45`) surface with Ice Blue checkmark or center dot.