# WhatsApp Accountant - UI/UX Implementation Plan

**Date**: 2026-02-13
**Status**: Draft
**Design Doc**: `docs/plans/2026-02-13-full-redesign-design.md`
**PRD**: `docs/plans/2026-02-13-redesign-PRD.md`

---

## Table of Contents

1. [Design Philosophy & Aesthetic Direction](#1-design-philosophy--aesthetic-direction)
2. [Design Tokens & CSS Variables](#2-design-tokens--css-variables)
3. [Typography System](#3-typography-system)
4. [Color System](#4-color-system)
5. [Spacing & Layout Grid](#5-spacing--layout-grid)
6. [Elevation & Shadows](#6-elevation--shadows)
7. [Animation & Transitions](#7-animation--transitions)
8. [Ionic Component Usage Guide](#8-ionic-component-usage-guide)
9. [Shared Components](#9-shared-components)
10. [Dashboard View (Home)](#10-dashboard-view-home)
11. [Customers View](#11-customers-view)
12. [Customer Detail View](#12-customer-detail-view)
13. [Transactions View](#13-transactions-view)
14. [Settings View](#14-settings-view)
15. [Transaction Form Modal](#15-transaction-form-modal)
16. [Skeleton Loading Patterns](#16-skeleton-loading-patterns)
17. [Empty States & Error States](#17-empty-states--error-states)
18. [Dark Mode Specifications](#18-dark-mode-specifications)
19. [Responsive Breakpoints](#19-responsive-breakpoints)
20. [Accessibility Requirements](#20-accessibility-requirements)

---

## 1. Design Philosophy & Aesthetic Direction

### Concept: "Egyptian Fintech Ledger"

A refined, high-contrast banking aesthetic inspired by Revolut and CashApp, localized for Egyptian Arabic. The design language is **clean, confident, and data-forward** -- every pixel serves the shop owner who needs to glance at financial data between customers.

### Core Principles

1. **Data Density with Clarity** -- Show the most important numbers prominently. Balances, amounts, and counts are the hero content, not decorative elements.
2. **Color as Meaning** -- Red means debt/money owed. Green means credit/money available. These colors are never used decoratively, only semantically.
3. **Depth through Elevation** -- Cards float above the background with subtle shadows. Active/focused elements rise higher. This creates a clear visual hierarchy without borders.
4. **Arabic-First Layout** -- RTL is not an afterthought. The entire flow starts from the right. Numbers in phone fields and reference numbers use LTR direction within the RTL context.
5. **Micro-feedback** -- Every tap has a response. Buttons depress, cards lift, transitions guide the eye.

### Memorable Detail

The **gradient header bar** that shifts from deep forest green to a slightly lighter emerald -- a nod to WhatsApp's identity but elevated to feel like a premium banking toolbar. Combined with the Cairo font's geometric Arabic letterforms, this creates an instantly recognizable brand feeling.

---

## 2. Design Tokens & CSS Variables

All design tokens are defined as CSS custom properties in `src/style.css` under `:root`.

```css
:root {
  /* ============================================ */
  /* BRAND COLORS                                 */
  /* ============================================ */
  --wa-primary: #1B8A5A;
  --wa-primary-rgb: 27, 138, 90;
  --wa-primary-light: #25D366;
  --wa-primary-light-rgb: 37, 211, 102;
  --wa-primary-dark: #14694A;
  --wa-primary-contrast: #FFFFFF;

  /* ============================================ */
  /* SEMANTIC COLORS                              */
  /* ============================================ */
  --wa-danger: #E53935;
  --wa-danger-rgb: 229, 57, 53;
  --wa-danger-light: #FF6B6B;
  --wa-danger-bg: rgba(229, 57, 53, 0.08);

  --wa-success: #43A047;
  --wa-success-rgb: 67, 160, 71;
  --wa-success-light: #66BB6A;
  --wa-success-bg: rgba(67, 160, 71, 0.08);

  --wa-warning: #FB8C00;
  --wa-warning-rgb: 251, 140, 0;
  --wa-warning-light: #FFA726;
  --wa-warning-bg: rgba(251, 140, 0, 0.08);

  --wa-info: #1E88E5;
  --wa-info-rgb: 30, 136, 229;
  --wa-info-bg: rgba(30, 136, 229, 0.08);

  /* ============================================ */
  /* NEUTRAL COLORS (LIGHT MODE)                  */
  /* ============================================ */
  --wa-background: #F5F6FA;
  --wa-surface: #FFFFFF;
  --wa-surface-secondary: #F8F9FC;
  --wa-border: #E8EAF0;
  --wa-border-light: #F0F1F5;

  --wa-text-primary: #1A1D26;
  --wa-text-secondary: #6B7280;
  --wa-text-tertiary: #9CA3AF;
  --wa-text-inverse: #FFFFFF;

  /* ============================================ */
  /* ELEVATION (SHADOWS)                          */
  /* ============================================ */
  --wa-shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.04);
  --wa-shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04);
  --wa-shadow-md: 0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04);
  --wa-shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.10), 0 4px 8px rgba(0, 0, 0, 0.04);
  --wa-shadow-xl: 0 16px 48px rgba(0, 0, 0, 0.12), 0 8px 16px rgba(0, 0, 0, 0.06);

  /* ============================================ */
  /* BORDER RADIUS                                */
  /* ============================================ */
  --wa-radius-xs: 4px;
  --wa-radius-sm: 8px;
  --wa-radius-md: 12px;
  --wa-radius-lg: 16px;
  --wa-radius-xl: 20px;
  --wa-radius-2xl: 24px;
  --wa-radius-full: 9999px;

  /* ============================================ */
  /* SPACING SCALE (4px base)                     */
  /* ============================================ */
  --wa-space-1: 4px;
  --wa-space-2: 8px;
  --wa-space-3: 12px;
  --wa-space-4: 16px;
  --wa-space-5: 20px;
  --wa-space-6: 24px;
  --wa-space-8: 32px;
  --wa-space-10: 40px;
  --wa-space-12: 48px;
  --wa-space-16: 64px;

  /* ============================================ */
  /* TYPOGRAPHY                                   */
  /* ============================================ */
  --wa-font-family: 'Cairo', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --wa-font-mono: 'IBM Plex Mono', 'Courier New', monospace;

  --wa-text-xs: 0.6875rem;     /* 11px */
  --wa-text-sm: 0.8125rem;     /* 13px */
  --wa-text-base: 0.9375rem;   /* 15px */
  --wa-text-lg: 1.0625rem;     /* 17px */
  --wa-text-xl: 1.25rem;       /* 20px */
  --wa-text-2xl: 1.5rem;       /* 24px */
  --wa-text-3xl: 1.875rem;     /* 30px */
  --wa-text-4xl: 2.25rem;      /* 36px */

  --wa-leading-tight: 1.25;
  --wa-leading-normal: 1.5;
  --wa-leading-relaxed: 1.75;

  --wa-font-normal: 400;
  --wa-font-medium: 500;
  --wa-font-semibold: 600;
  --wa-font-bold: 700;

  /* ============================================ */
  /* TRANSITIONS                                  */
  /* ============================================ */
  --wa-transition-fast: 120ms;
  --wa-transition-normal: 200ms;
  --wa-transition-slow: 350ms;
  --wa-ease-default: cubic-bezier(0.4, 0, 0.2, 1);
  --wa-ease-in: cubic-bezier(0.4, 0, 1, 1);
  --wa-ease-out: cubic-bezier(0, 0, 0.2, 1);
  --wa-ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);

  /* ============================================ */
  /* Z-INDEX SCALE                                */
  /* ============================================ */
  --wa-z-dropdown: 100;
  --wa-z-sticky: 200;
  --wa-z-modal: 300;
  --wa-z-toast: 400;
  --wa-z-fab: 500;

  /* ============================================ */
  /* CHART COLORS                                 */
  /* ============================================ */
  --wa-chart-debt: #E53935;
  --wa-chart-credit: #43A047;
  --wa-chart-payment-in: #1E88E5;
  --wa-chart-payment-out: #FB8C00;
  --wa-chart-grid: #E8EAF0;
  --wa-chart-label: #9CA3AF;
}
```

---

## 3. Typography System

### Font Stack

**Primary**: Cairo (Google Fonts) -- a geometric Arabic/Latin font with clean, modern letterforms ideal for financial data. Loaded weights: 400, 500, 600, 700.

**Monospace**: IBM Plex Mono -- for reference numbers, debug data, and JSON display. Provides excellent readability for numerical data.

### Type Scale

| Token | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| `heading-1` | `--wa-text-3xl` (30px) | 700 | 1.25 | Page titles (rarely used on mobile) |
| `heading-2` | `--wa-text-2xl` (24px) | 700 | 1.25 | Section headers, large balance display |
| `heading-3` | `--wa-text-xl` (20px) | 700 | 1.25 | Card titles, customer name in detail |
| `heading-4` | `--wa-text-lg` (17px) | 600 | 1.3 | Sub-headings, summary card values |
| `body` | `--wa-text-base` (15px) | 400 | 1.5 | Default body text, descriptions |
| `body-medium` | `--wa-text-base` (15px) | 500 | 1.5 | Emphasized body text, list items |
| `body-bold` | `--wa-text-base` (15px) | 600 | 1.5 | Labels, important values |
| `caption` | `--wa-text-sm` (13px) | 400 | 1.5 | Timestamps, secondary info, hints |
| `caption-bold` | `--wa-text-sm` (13px) | 600 | 1.5 | Badges, chip labels |
| `overline` | `--wa-text-xs` (11px) | 600 | 1.5 | Category labels, section headers |
| `amount-large` | `--wa-text-2xl` (24px) | 700 | 1.25 | Primary balance display |
| `amount-medium` | `--wa-text-lg` (17px) | 700 | 1.3 | Transaction amounts |
| `amount-small` | `--wa-text-base` (15px) | 600 | 1.5 | Summary card amounts |

### Utility CSS Classes

```css
.wa-heading-1 { font-size: var(--wa-text-3xl); font-weight: var(--wa-font-bold); line-height: var(--wa-leading-tight); }
.wa-heading-2 { font-size: var(--wa-text-2xl); font-weight: var(--wa-font-bold); line-height: var(--wa-leading-tight); }
.wa-heading-3 { font-size: var(--wa-text-xl); font-weight: var(--wa-font-bold); line-height: var(--wa-leading-tight); }
.wa-heading-4 { font-size: var(--wa-text-lg); font-weight: var(--wa-font-semibold); line-height: 1.3; }
.wa-body { font-size: var(--wa-text-base); font-weight: var(--wa-font-normal); line-height: var(--wa-leading-normal); }
.wa-caption { font-size: var(--wa-text-sm); font-weight: var(--wa-font-normal); line-height: var(--wa-leading-normal); color: var(--wa-text-secondary); }
.wa-overline { font-size: var(--wa-text-xs); font-weight: var(--wa-font-semibold); line-height: var(--wa-leading-normal); text-transform: uppercase; letter-spacing: 0.5px; color: var(--wa-text-tertiary); }
.wa-amount-large { font-size: var(--wa-text-2xl); font-weight: var(--wa-font-bold); line-height: var(--wa-leading-tight); font-feature-settings: 'tnum'; }
.wa-amount-medium { font-size: var(--wa-text-lg); font-weight: var(--wa-font-bold); line-height: 1.3; font-feature-settings: 'tnum'; }
.wa-mono { font-family: var(--wa-font-mono); direction: ltr; }
```

### Special Rules

- **Currency amounts**: Always use `font-feature-settings: 'tnum'` for tabular (fixed-width) numerals so columns align
- **Phone numbers**: Always wrapped in `direction: ltr; text-align: right;`
- **Reference numbers**: Use monospace font, LTR direction, prefixed with `#`
- **Arabic numerals**: Display using Arabic-Indic numerals via Intl formatting (`ar-EG` locale)

---

## 4. Color System

### Semantic Color Map

| Purpose | Light Mode | Dark Mode | CSS Variable |
|---------|-----------|-----------|-------------|
| Debt/Owed to shop | `#E53935` | `#FF6B6B` | `--wa-danger` / `--wa-danger-light` |
| Credit/Owed by shop | `#43A047` | `#66BB6A` | `--wa-success` / `--wa-success-light` |
| Payment received | `#1E88E5` | `#42A5F5` | `--wa-info` |
| Payment sent | `#FB8C00` | `#FFA726` | `--wa-warning` |
| Balanced/Even | `#9CA3AF` | `#6B7280` | `--wa-text-tertiary` |
| Connected | `#43A047` | `#66BB6A` | `--wa-success` |
| Disconnected | `#E53935` | `#FF6B6B` | `--wa-danger` |
| Connecting | `#FB8C00` | `#FFA726` | `--wa-warning` |

### Background Tints (for cards/badges)

Each semantic color has a tinted background variant at 8% opacity for use in badges, status indicators, and summary cards:

```css
/* Usage: background for debt card */
background: var(--wa-danger-bg);  /* rgba(229, 57, 53, 0.08) */

/* Usage: background for credit badge */
background: var(--wa-success-bg); /* rgba(67, 160, 71, 0.08) */
```

### Gradient Definitions

```css
/* Header toolbar gradient */
--wa-gradient-header: linear-gradient(135deg, #14694A 0%, #1B8A5A 50%, #25D366 100%);

/* Card shimmer (for premium feel on summary cards) */
--wa-gradient-shimmer: linear-gradient(110deg, transparent 33%, rgba(255,255,255,0.05) 50%, transparent 66%);

/* Debt gradient (for chart fills) */
--wa-gradient-debt: linear-gradient(180deg, rgba(229,57,53,0.3) 0%, rgba(229,57,53,0.02) 100%);

/* Credit gradient (for chart fills) */
--wa-gradient-credit: linear-gradient(180deg, rgba(67,160,71,0.3) 0%, rgba(67,160,71,0.02) 100%);
```

---

## 5. Spacing & Layout Grid

### Spacing Scale

Based on a 4px unit. Use the token names consistently:

| Token | Value | Usage |
|-------|-------|-------|
| `--wa-space-1` | 4px | Minimum gap between tight elements (badge padding) |
| `--wa-space-2` | 8px | Icon-to-text gap, compact list item padding |
| `--wa-space-3` | 12px | Standard inline spacing, chip margins |
| `--wa-space-4` | 16px | Standard content padding, card inner padding |
| `--wa-space-5` | 20px | Section gaps within a card |
| `--wa-space-6` | 24px | Card-to-card gap, section separation |
| `--wa-space-8` | 32px | Major section separation |
| `--wa-space-10` | 40px | Page top/bottom padding |
| `--wa-space-12` | 48px | Large empty state spacing |
| `--wa-space-16` | 64px | FAB clearance at bottom |

### Page Layout

```
+------------------------------------------+
|  IonHeader (56px mobile / 64px tablet)   |
+------------------------------------------+
|                                          |
|  IonContent                              |
|    padding: 0 var(--wa-space-4)          |
|                                          |
|  +------------------------------------+ |
|  |  Section (margin-bottom: space-6)   | |
|  +------------------------------------+ |
|                                          |
|  +------------------------------------+ |
|  |  Section                            | |
|  +------------------------------------+ |
|                                          |
|  (bottom padding: space-16 for FAB)      |
|                                          |
+------------------------------------------+
|  IonTabBar (56px)                        |
+------------------------------------------+
```

### Content Width Constraints

| Breakpoint | Max Content Width | Side Padding |
|------------|------------------|--------------|
| < 576px (phone) | 100% | 16px |
| 576-768px (large phone) | 100% | 16px |
| 768-1024px (tablet) | 720px (centered) | auto |
| > 1024px (desktop) | 960px (centered) | auto |

### Card Layout

Cards use a consistent inner structure:

```
+------------------------------------------+
| Card Header (padding: space-4 space-4)   |
|   Title (heading-4)                      |
|   Subtitle (caption)                     |
+------------------------------------------+
| Card Content (padding: 0 space-4 space-4)|
|   ... content ...                        |
+------------------------------------------+
```

---

## 6. Elevation & Shadows

### Shadow Levels

| Level | Token | Usage |
|-------|-------|-------|
| 0 (flat) | none | Inline elements, list items |
| 1 (subtle) | `--wa-shadow-xs` | Chips, badges, dividers |
| 2 (default) | `--wa-shadow-sm` | Cards at rest, search bar |
| 3 (raised) | `--wa-shadow-md` | Cards on hover, active segments |
| 4 (floating) | `--wa-shadow-lg` | Modals, FAB, action sheets |
| 5 (overlay) | `--wa-shadow-xl` | Toasts, popovers |

### Interactive Shadow Behavior

- **Cards**: `--wa-shadow-sm` at rest, `--wa-shadow-md` on hover/focus
- **FAB**: `--wa-shadow-lg` at rest, `--wa-shadow-xl` on active
- **Buttons**: `--wa-shadow-xs` at rest, lift slightly on active then compress
- **Modals**: `--wa-shadow-xl` always

---

## 7. Animation & Transitions

### Transition Defaults

All interactive elements use:
```css
transition: all var(--wa-transition-normal) var(--wa-ease-default);
```

### Specific Animations

| Element | Trigger | Animation |
|---------|---------|-----------|
| Card tap | `:active` | `transform: scale(0.98)` over 120ms |
| Card hover | `:hover` | Shadow elevation increase, 200ms |
| FAB tap | `:active` | `transform: scale(0.92)` over 100ms |
| Page enter | route change | Slide from left (RTL) + fade, 300ms |
| Modal enter | open | Slide up from bottom, 350ms with ease-out |
| Modal exit | close | Slide down + fade, 250ms with ease-in |
| Toast enter | show | Slide down from top, 250ms with bounce ease |
| Toast exit | dismiss | Fade out, 150ms |
| Skeleton pulse | continuous | Opacity 0.4 to 1.0, 1.5s infinite |
| List items | page load | Stagger fade-in, 50ms delay per item, max 10 items |
| Summary cards | page load | Stagger slide-up + fade, 80ms delay per card |
| Segment change | segment tap | Content cross-fade, 200ms |
| Search expand | focus | IonSearchbar gains focus glow, 200ms |
| Chip dismiss | X tap | Scale to 0 + fade, 150ms |
| Refresh spinner | pull | Ionic native IonRefresher animation |
| Balance number | data change | Brief scale pulse (1.0 -> 1.05 -> 1.0), 300ms |

### CSS Keyframes

```css
@keyframes wa-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes wa-slide-up {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes wa-slide-down {
  from { opacity: 0; transform: translateY(-12px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes wa-scale-in {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes wa-skeleton-pulse {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 1; }
}

@keyframes wa-number-pop {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

@keyframes wa-stagger-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
```

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 8. Ionic Component Usage Guide

### When to Use Which Ionic Component

| Need | Ionic Component | Configuration |
|------|----------------|---------------|
| Page wrapper | `IonPage` | Always the root of each view |
| Top navigation bar | `IonHeader` + `IonToolbar` | `class="ion-no-border"`, custom gradient background |
| Scrollable content | `IonContent` | `:fullscreen="true"` |
| Pull to refresh | `IonRefresher` + `IonRefresherContent` | `slot="fixed"` inside IonContent |
| Bottom tabs | `IonTabs` + `IonTabBar` + `IonTabButton` | In AppTabs.vue |
| Search input | `IonSearchbar` | `:debounce="300"`, `:animated="true"`, Arabic placeholder |
| Category toggle | `IonSegment` + `IonSegmentButton` | `:value` bound to filter state |
| Filter chips | `IonChip` | With `IonIcon` close button for dismiss |
| Infinite scroll | `IonInfiniteScroll` + `IonInfiniteScrollContent` | `threshold="100px"`, Arabic loading text |
| Floating action btn | `IonFab` + `IonFabButton` | `slot="fixed"` `vertical="bottom"` `horizontal="start"` (start = left in RTL) |
| Full-page modal | `IonModal` | `:breakpoints="[0, 0.5, 1]"` for sheet modal |
| Action menu | `IonActionSheet` | With Arabic button labels and role assignments |
| Confirmation dialog | `IonAlert` | Arabic header/message/button text |
| Toast notification | `IonToast` | `position="top"`, color-coded, with dismiss button |
| Skeleton loader | `IonSkeletonText` | `:animated="true"`, width/height matching real content |
| Status badge | `IonBadge` | Color-coded by transaction type or status |
| List | `IonList` + `IonItem` | With `button` prop for tappable items |
| Accordion | `IonAccordionGroup` + `IonAccordion` | For collapsible sections in Settings |
| Date picker | `IonDatetime` | Arabic locale, modal presentation |
| Select dropdown | `IonSelect` + `IonSelectOption` | `interface="action-sheet"` for mobile |
| Toggle | `IonToggle` | For boolean settings |

### IonSearchbar Configuration

```vue
<ion-searchbar
  v-model="searchQuery"
  :debounce="300"
  :animated="true"
  placeholder="البحث عن عميل..."
  show-clear-button="focus"
  inputmode="text"
  enterkeyhint="search"
  class="wa-searchbar"
  aria-label="البحث"
/>
```

Style overrides:
```css
.wa-searchbar {
  --background: var(--wa-surface);
  --border-radius: var(--wa-radius-md);
  --box-shadow: var(--wa-shadow-sm);
  --placeholder-color: var(--wa-text-tertiary);
  --icon-color: var(--wa-text-tertiary);
  --clear-button-color: var(--wa-text-secondary);
  padding: var(--wa-space-2) var(--wa-space-4);
}
```

### IonSegment Configuration

```vue
<ion-segment v-model="activeFilter" :scrollable="true" mode="ios">
  <ion-segment-button value="all">
    <ion-label>الكل</ion-label>
  </ion-segment-button>
  <ion-segment-button value="debit">
    <ion-label>عليهم</ion-label>
  </ion-segment-button>
  <ion-segment-button value="credit">
    <ion-label>لهم</ion-label>
  </ion-segment-button>
  <ion-segment-button value="even">
    <ion-label>متساوي</ion-label>
  </ion-segment-button>
</ion-segment>
```

Style overrides:
```css
ion-segment {
  --background: var(--wa-surface-secondary);
  border-radius: var(--wa-radius-md);
  padding: var(--wa-space-1);
}

ion-segment-button {
  --border-radius: var(--wa-radius-sm);
  --indicator-color: var(--wa-surface);
  --indicator-box-shadow: var(--wa-shadow-sm);
  --color: var(--wa-text-secondary);
  --color-checked: var(--wa-text-primary);
  font-weight: var(--wa-font-semibold);
  font-size: var(--wa-text-sm);
  min-height: 36px;
}
```

### IonFab Configuration

```vue
<ion-fab slot="fixed" vertical="bottom" horizontal="start">
  <ion-fab-button @click="openTransactionForm" aria-label="إضافة معاملة">
    <ion-icon :icon="addOutline" />
  </ion-fab-button>
</ion-fab>
```

Style:
```css
ion-fab-button {
  --background: var(--wa-primary);
  --background-hover: var(--wa-primary-dark);
  --box-shadow: var(--wa-shadow-lg);
  --color: var(--wa-primary-contrast);
  width: 56px;
  height: 56px;
}
```

### IonModal (Sheet Modal)

```vue
<ion-modal
  :is-open="isOpen"
  :breakpoints="[0, 0.5, 0.75, 1]"
  :initial-breakpoint="0.75"
  :backdrop-dismiss="true"
  handle
  @did-dismiss="close"
>
  <div class="modal-content">
    <!-- Content -->
  </div>
</ion-modal>
```

### IonInfiniteScroll

```vue
<ion-infinite-scroll
  @ionInfinite="loadMore"
  threshold="100px"
  :disabled="!hasMore"
>
  <ion-infinite-scroll-content
    loading-spinner="crescent"
    loading-text="جاري التحميل..."
  />
</ion-infinite-scroll>
```

---

## 9. Shared Components

### Component Tree Overview

```
src/components/
  shared/
    AppTabs.vue              -- Bottom tab navigation (4 tabs)
    StatusBadge.vue          -- Connection status dot indicator
    EmptyState.vue           -- Generic empty state with icon + message
    LoadingState.vue         -- Full-area loading with skeleton options
    BalanceDisplay.vue       -- Formatted balance with color + direction
    AvatarInitial.vue        -- Circle with letter initial
    AmountText.vue           -- Color-coded currency amount
    TransactionTypeBadge.vue -- Colored badge for transaction type
    PageHeader.vue           -- Standardized page header with gradient
  dashboard/
    SummaryCards.vue         -- Horizontal scrolling summary cards
    TrendChart.vue           -- ApexCharts area chart
    RecentTransactions.vue   -- Recent transaction list
  customers/
    CustomerCard.vue         -- Single customer list item
    CustomerSearch.vue       -- Search + segment filter bar
    CustomerDetail.vue       -- Full customer detail view content
    CustomerActions.vue      -- Action buttons (message, add, call)
    BalanceSparkline.vue     -- Small sparkline chart
  transactions/
    TransactionCard.vue      -- Single transaction list item
    TransactionForm.vue      -- Add/edit transaction modal form
    TransactionFilters.vue   -- Chip-based filter bar
  settings/
    ConnectionCard.vue       -- Connection status + QR code
    QRDisplay.vue            -- QR code image display
    AccountInfo.vue          -- Account info list
    CommandReference.vue     -- WhatsApp command help
  index.ts                   -- Barrel exports
```

### 9.1 AppTabs.vue

**Purpose**: Bottom tab navigation container.

```
Props: none
Events: none
Slots: none
```

**Component Tree**:
```vue
<IonTabs>
  <IonRouterOutlet />
  <IonTabBar slot="bottom" class="wa-tab-bar">
    <IonTabButton tab="dashboard" href="/dashboard">
      <IonIcon :icon="homeOutline" />
      <IonLabel>الرئيسية</IonLabel>
    </IonTabButton>
    <IonTabButton tab="customers" href="/customers">
      <IonIcon :icon="peopleOutline" />
      <IonLabel>العملاء</IonLabel>
    </IonTabButton>
    <IonTabButton tab="transactions" href="/transactions">
      <IonIcon :icon="receiptOutline" />
      <IonLabel>المعاملات</IonLabel>
    </IonTabButton>
    <IonTabButton tab="settings" href="/settings">
      <IonIcon :icon="settingsOutline" />
      <IonLabel>الإعدادات</IonLabel>
    </IonTabButton>
  </IonTabBar>
</IonTabs>
```

**Styling**:
```css
.wa-tab-bar {
  --background: var(--wa-surface);
  --border: 1px solid var(--wa-border-light);
  --color: var(--wa-text-tertiary);
  --color-selected: var(--wa-primary);
  height: 56px;
  box-shadow: 0 -1px 8px rgba(0, 0, 0, 0.04);
}

.wa-tab-bar ion-tab-button {
  font-size: var(--wa-text-xs);
  font-weight: var(--wa-font-medium);
}

.wa-tab-bar ion-tab-button.tab-selected {
  font-weight: var(--wa-font-semibold);
}

.wa-tab-bar ion-icon {
  font-size: 22px;
}
```

### 9.2 StatusBadge.vue

**Purpose**: Small colored dot with label for connection status.

```typescript
interface Props {
  status: 'connected' | 'disconnected' | 'connecting'
  showLabel?: boolean // default false
  size?: 'sm' | 'md' // default 'sm'
}
```

**Visual**:
- `sm`: 8px dot
- `md`: 12px dot with optional text label
- Colors: green (connected), red (disconnected), amber pulse animation (connecting)

### 9.3 EmptyState.vue

**Purpose**: Full-area empty state with icon, title, description, optional action button.

```typescript
interface Props {
  icon: string          // Ionicon name
  title: string         // Arabic heading
  subtitle?: string     // Arabic description
  actionText?: string   // Button text
}

interface Emits {
  action: []
}
```

**Visual Spec**:
- Centered vertically and horizontally in parent
- Icon: 64px inside a 96px circle with `--wa-primary-light` at 10% opacity background
- Title: `heading-3`, `--wa-text-primary`
- Subtitle: `body`, `--wa-text-secondary`, max-width 280px
- Action button: `IonButton` outline, `--wa-primary` color
- Min-height: 300px

### 9.4 BalanceDisplay.vue

**Purpose**: Renders a formatted balance amount with color coding and direction label.

```typescript
interface Props {
  amount: number
  direction: 'CREDIT' | 'DEBIT' | 'EVEN'
  size?: 'sm' | 'md' | 'lg'     // default 'md'
  showLabel?: boolean             // default true, shows "عليه" / "له" / "متوازن"
  showCurrency?: boolean          // default true, shows "جنيه"
}
```

**Visual**:
- `sm`: `--wa-text-base`, weight 600
- `md`: `--wa-text-lg`, weight 700
- `lg`: `--wa-text-2xl`, weight 700
- DEBIT: `--wa-danger` color, label "عليه"
- CREDIT: `--wa-success` color, label "له"
- EVEN: `--wa-text-tertiary` color, label "الحساب متوازن"

### 9.5 AvatarInitial.vue

**Purpose**: Circle avatar with the first letter of name (or first digit of phone if no name).

```typescript
interface Props {
  name?: string | null
  phone: string
  size?: 'sm' | 'md' | 'lg'  // 32px, 40px, 56px
  color?: string               // optional override, otherwise auto-assigned
}
```

**Visual**:
- Circle with background color derived from a hash of the phone number (palette of 8 muted colors)
- White text, centered, bold weight
- Sizes: sm=32px (text-sm), md=40px (text-base), lg=56px (text-xl)

Color palette for avatars:
```css
--wa-avatar-1: #5C6BC0;  /* indigo */
--wa-avatar-2: #26A69A;  /* teal */
--wa-avatar-3: #EF5350;  /* red */
--wa-avatar-4: #AB47BC;  /* purple */
--wa-avatar-5: #42A5F5;  /* blue */
--wa-avatar-6: #66BB6A;  /* green */
--wa-avatar-7: #FFA726;  /* orange */
--wa-avatar-8: #78909C;  /* blue-grey */
```

### 9.6 AmountText.vue

**Purpose**: Renders a currency amount with semantic color.

```typescript
interface Props {
  amount: number
  type?: 'CREDIT' | 'DEBIT' | 'PAYMENT_IN' | 'PAYMENT_OUT' | 'neutral'
  size?: 'sm' | 'md' | 'lg'
  showSign?: boolean  // show +/- prefix
}
```

### 9.7 TransactionTypeBadge.vue

**Purpose**: Small colored badge showing transaction type in Arabic.

```typescript
interface Props {
  type: 'CREDIT' | 'DEBIT' | 'PAYMENT_IN' | 'PAYMENT_OUT'
}
```

**Visual**:
- Pill shape (`border-radius: --wa-radius-full`)
- Background: semantic color at 10% opacity
- Text: semantic color, `caption-bold` size
- Padding: `--wa-space-1` vertical, `--wa-space-3` horizontal
- Labels: عليه (DEBIT), له (CREDIT), تم دفع (PAYMENT_IN), تم تحويل (PAYMENT_OUT)

### 9.8 PageHeader.vue

**Purpose**: Standardized page header with gradient toolbar.

```typescript
interface Props {
  title: string
  showBackButton?: boolean
  showStatusBadge?: boolean
  backHref?: string
}

interface Slots {
  'end-buttons': void
}
```

**Visual**:
```vue
<IonHeader class="ion-no-border">
  <IonToolbar class="wa-toolbar">
    <IonButtons v-if="showBackButton" slot="start">
      <IonBackButton :default-href="backHref" />
    </IonButtons>
    <IonTitle class="wa-title">{{ title }}</IonTitle>
    <IonButtons slot="end">
      <StatusBadge v-if="showStatusBadge" status="..." />
      <slot name="end-buttons" />
    </IonButtons>
  </IonToolbar>
</IonHeader>
```

Toolbar style:
```css
.wa-toolbar {
  --background: var(--wa-primary);
  --color: var(--wa-primary-contrast);
  --min-height: 56px;
}

.wa-title {
  font-weight: var(--wa-font-bold);
  font-size: var(--wa-text-lg);
  letter-spacing: -0.2px;
}

/* On tablet+ */
@media (min-width: 768px) {
  .wa-toolbar { --min-height: 64px; }
}
```

---

## 10. Dashboard View (Home)

**Route**: `/dashboard`
**File**: `src/views/DashboardView.vue`

### Component Tree

```vue
<IonPage>
  <PageHeader title="الرئيسية" :show-status-badge="true">
    <template #end-buttons>
      <StatusBadge :status="connectionStatus" size="md" />
    </template>
  </PageHeader>

  <IonContent :fullscreen="true">
    <IonRefresher slot="fixed" @ionRefresh="handleRefresh">
      <IonRefresherContent />
    </IonRefresher>

    <div class="dashboard-content">
      <!-- Summary Cards (horizontal scroll) -->
      <SummaryCards
        :total-customers="totalCustomers"
        :total-debt="totalDebt"
        :total-credit="totalCredit"
        :net-balance="netBalance"
        :net-direction="netDirection"
        :loading="loading"
      />

      <!-- Trend Chart -->
      <section class="dashboard-section">
        <h3 class="section-title">الاتجاه الشهري</h3>
        <TrendChart
          :transactions="allTransactions"
          :loading="loading"
        />
      </section>

      <!-- Recent Transactions -->
      <section class="dashboard-section">
        <div class="section-header">
          <h3 class="section-title">آخر المعاملات</h3>
          <IonButton fill="clear" size="small" router-link="/transactions">
            عرض الكل
          </IonButton>
        </div>
        <RecentTransactions
          :transactions="recentTransactions"
          :loading="loading"
          @tap-transaction="goToCustomer"
        />
      </section>
    </div>

    <!-- FAB: Add Transaction -->
    <IonFab slot="fixed" vertical="bottom" horizontal="start">
      <IonFabButton @click="openTransactionForm">
        <IonIcon :icon="addOutline" />
      </IonFabButton>
    </IonFab>
  </IonContent>

  <!-- Transaction Form Modal -->
  <TransactionForm
    :is-open="showTransactionForm"
    @close="showTransactionForm = false"
    @saved="handleTransactionSaved"
  />
</IonPage>
```

### 10.1 SummaryCards.vue

**Purpose**: Horizontal scrolling row of 4 summary metric cards.

```typescript
interface Props {
  totalCustomers: number
  totalDebt: number
  totalCredit: number
  netBalance: number
  netDirection: BalanceDirection
  loading: boolean
}
```

**Layout**:
```
[ Total Customers ] [ Total Debt ] [ Total Credit ] [ Net Balance ]
         <--- horizontally scrollable --->
```

Each card:
- Width: 150px on mobile, 180px on tablet
- Height: auto (content-driven)
- Border-radius: `--wa-radius-lg`
- Background: `--wa-surface`
- Shadow: `--wa-shadow-sm`
- Padding: `--wa-space-4`
- Gap between cards: `--wa-space-3`

Card internal layout:
```
+-------------------------------+
|  [icon]  label (overline)     |
|                               |
|  Value (amount-small)         |
|  Count or direction (caption) |
+-------------------------------+
```

- **Total Customers**: Icon `people-outline` in `--wa-info-bg`, value = count, subtitle = "عميل"
- **Total Debt**: Icon `arrow-down-circle-outline` in `--wa-danger-bg`, value = amount in red, subtitle = "عليهم"
- **Total Credit**: Icon `arrow-up-circle-outline` in `--wa-success-bg`, value = amount in green, subtitle = "لهم"
- **Net Balance**: Icon `wallet-outline`, value = amount color by direction, subtitle = direction label

Horizontal scroll container:
```css
.summary-cards-scroll {
  display: flex;
  gap: var(--wa-space-3);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding: var(--wa-space-4);
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.summary-cards-scroll::-webkit-scrollbar {
  display: none;
}

.summary-card {
  scroll-snap-align: start;
  flex: 0 0 150px;
  min-width: 150px;
}

@media (min-width: 768px) {
  .summary-card { flex: 1 1 0; min-width: 0; }
  .summary-cards-scroll { overflow-x: visible; }
}
```

### 10.2 TrendChart.vue

**Purpose**: Area chart showing monthly debt vs credit trends.

```typescript
interface Props {
  transactions: Transaction[]
  loading: boolean
}
```

**ApexCharts Configuration**:
```typescript
const chartOptions = {
  chart: {
    type: 'area',
    height: 240,
    fontFamily: 'Cairo, sans-serif',
    toolbar: { show: false },
    zoom: { enabled: false },
    rtl: true,
    sparkline: { enabled: false }
  },
  colors: ['#E53935', '#43A047'],
  fill: {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.3,
      opacityTo: 0.05,
      stops: [0, 100]
    }
  },
  stroke: { curve: 'smooth', width: 2.5 },
  xaxis: {
    categories: arabicMonths, // ['يناير', 'فبراير', ...]
    labels: {
      style: {
        fontFamily: 'Cairo',
        fontSize: '11px',
        colors: 'var(--wa-text-tertiary)'
      }
    }
  },
  yaxis: {
    labels: {
      formatter: (val: number) => formatCompactCurrency(val),
      style: {
        fontFamily: 'Cairo',
        fontSize: '11px',
        colors: 'var(--wa-text-tertiary)'
      }
    }
  },
  grid: {
    borderColor: 'var(--wa-chart-grid)',
    strokeDashArray: 4
  },
  tooltip: {
    y: { formatter: (val: number) => formatCurrency(val) },
    style: { fontFamily: 'Cairo' }
  },
  legend: {
    fontFamily: 'Cairo',
    fontSize: '13px',
    labels: { colors: 'var(--wa-text-secondary)' }
  },
  dataLabels: { enabled: false }
}
```

Container:
- Background: `--wa-surface`
- Border-radius: `--wa-radius-lg`
- Shadow: `--wa-shadow-sm`
- Padding: `--wa-space-4`
- Min-height: 280px (to avoid layout shift during load)
- When empty: show EmptyState with "لا توجد بيانات كافية للرسم البياني"

### 10.3 RecentTransactions.vue

**Purpose**: Compact list of last 5-10 transactions.

```typescript
interface Props {
  transactions: Transaction[]
  loading: boolean
}

interface Emits {
  'tap-transaction': [transaction: Transaction]
}
```

**Visual per item**:
```
+---------------------------------------------------+
| [Avatar] Customer Name     [Amount]   [Time]      |
|          Type Badge         #Ref                   |
+---------------------------------------------------+
```

- Uses `IonList` with `IonItem` having `button` attribute
- Avatar: `AvatarInitial` component (sm size)
- Amount: `AmountText` component (sm size)
- Type: `TransactionTypeBadge` component
- Time: relative time in caption style
- When empty: inline message "لا توجد معاملات حديثة"
- Max 10 items displayed, no pagination

---

## 11. Customers View

**Route**: `/customers`
**File**: `src/views/CustomersView.vue`

### Component Tree

```vue
<IonPage>
  <PageHeader title="العملاء" :show-status-badge="true" />

  <IonContent :fullscreen="true">
    <IonRefresher slot="fixed" @ionRefresh="handleRefresh">
      <IonRefresherContent />
    </IonRefresher>

    <!-- Search & Filter -->
    <CustomerSearch
      v-model:search="searchQuery"
      v-model:filter="activeFilter"
      :counts="filterCounts"
    />

    <!-- Customer List -->
    <div class="customer-list-content">
      <!-- Loading Skeleton -->
      <template v-if="loading && !customers.length">
        <CustomerCardSkeleton v-for="i in 6" :key="i" />
      </template>

      <!-- Empty State -->
      <EmptyState
        v-else-if="!loading && filteredCustomers.length === 0 && !searchQuery"
        :icon="peopleOutline"
        title="لا توجد بيانات عملاء"
        subtitle="ابدأ باستخدام أوامر المحاسبة في واتساب لتسجيل المعاملات"
      />

      <!-- No Search Results -->
      <EmptyState
        v-else-if="!loading && filteredCustomers.length === 0 && searchQuery"
        :icon="searchOutline"
        title="لا توجد نتائج"
        subtitle="جرب البحث بكلمات مختلفة"
        action-text="مسح البحث"
        @action="clearSearch"
      />

      <!-- Customer Cards -->
      <template v-else>
        <CustomerCard
          v-for="customer in displayedCustomers"
          :key="customer.id"
          :customer="customer"
          @click="openCustomerDetail(customer.id)"
        />
      </template>

      <!-- Infinite Scroll -->
      <IonInfiniteScroll
        @ionInfinite="loadMore"
        threshold="100px"
        :disabled="!hasMore"
      >
        <IonInfiniteScrollContent loading-text="جاري التحميل..." />
      </IonInfiniteScroll>
    </div>
  </IonContent>
</IonPage>
```

### 11.1 CustomerSearch.vue

**Purpose**: Search bar + segment filter combination.

```typescript
interface Props {
  search: string
  filter: 'all' | 'debit' | 'credit' | 'even'
  counts: { all: number; debit: number; credit: number; even: number }
}

interface Emits {
  'update:search': [value: string]
  'update:filter': [value: string]
}
```

**Layout**:
```
+------------------------------------------+
|  [IonSearchbar]                          |
+------------------------------------------+
|  [الكل (42)] [عليهم (18)] [لهم (12)] [متساوي (12)] |
+------------------------------------------+
```

- Search bar: sticky at top (within content, not header)
- Segment: directly below search, same sticky behavior
- Background: `--wa-background` to blend with page
- Sticky container: `position: sticky; top: 0; z-index: var(--wa-z-sticky);`

Segment button with count:
```vue
<ion-segment-button value="debit">
  <ion-label>عليهم ({{ counts.debit }})</ion-label>
</ion-segment-button>
```

### 11.2 CustomerCard.vue

**Purpose**: Single customer list item card.

```typescript
interface Props {
  customer: CustomerWithBalance
}

interface Emits {
  click: []
}
```

**Layout**:
```
+---------------------------------------------------+
| [Avatar]  Customer Name            [Balance]       |
|           Phone Number          Last activity      |
+---------------------------------------------------+
```

- Container: `IonItem` with `button` prop, inside `IonList`
- Avatar: `AvatarInitial` (md size), slot="start"
- Name: `body-medium`, `--wa-text-primary` (fallback to phone if no name)
- Phone: `caption`, `--wa-text-secondary`, LTR direction
- Balance: `BalanceDisplay` (sm size), slot="end" area
- Last activity: `caption`, relative time
- Border: none (use gap between items instead)
- Card background: `--wa-surface`
- Border-radius: `--wa-radius-md`
- Margin-bottom: `--wa-space-2`
- Shadow: `--wa-shadow-xs`
- Active state: `scale(0.98)` + `--wa-shadow-sm`

---

## 12. Customer Detail View

**Route**: `/customers/:id` (or IonModal)
**File**: `src/views/CustomerDetailView.vue`

### Component Tree

```vue
<IonPage>
  <PageHeader
    :title="customerName"
    :show-back-button="true"
    back-href="/customers"
  />

  <IonContent :fullscreen="true">
    <IonRefresher slot="fixed" @ionRefresh="handleRefresh">
      <IonRefresherContent />
    </IonRefresher>

    <!-- Customer Profile Header -->
    <div class="customer-profile">
      <AvatarInitial :name="customer.name" :phone="customer.phone" size="lg" />
      <h2 class="customer-name">{{ customer.name || 'عميل' }}</h2>
      <p class="customer-phone" dir="ltr">{{ formatPhone(customer.phone) }}</p>
      <BalanceDisplay
        :amount="customer.balance.net"
        :direction="customer.balance.netDirection"
        size="lg"
      />
      <div class="balance-breakdown">
        <span class="breakdown-item debit">
          عليه: {{ formatCurrency(customer.balance.debit) }}
        </span>
        <span class="breakdown-divider">|</span>
        <span class="breakdown-item credit">
          له: {{ formatCurrency(customer.balance.credit) }}
        </span>
      </div>
    </div>

    <!-- Action Buttons -->
    <CustomerActions
      :phone="customer.phone"
      @send-message="openMessageModal"
      @add-transaction="openTransactionForm"
      @call="callCustomer"
    />

    <!-- Balance Sparkline (if 3+ transactions) -->
    <BalanceSparkline
      v-if="transactions.length >= 3"
      :transactions="transactions"
      :direction="customer.balance.netDirection"
    />

    <!-- Transaction History -->
    <section class="transactions-section">
      <h3 class="section-title">سجل المعاملات</h3>
      <IonList v-if="transactions.length > 0" class="transaction-list">
        <TransactionCard
          v-for="transaction in transactions"
          :key="transaction.id"
          :transaction="transaction"
          :show-customer="false"
          @tap="openTransactionActions(transaction)"
        />
      </IonList>
      <EmptyState
        v-else-if="!loading"
        :icon="receiptOutline"
        title="لا توجد معاملات"
        subtitle="لا توجد معاملات لهذا العميل بعد"
      />
    </section>
  </IonContent>

  <!-- Action Sheet for transaction actions -->
  <IonActionSheet
    :is-open="showActionSheet"
    :header="actionSheetHeader"
    :buttons="actionSheetButtons"
    @did-dismiss="showActionSheet = false"
  />
</IonPage>
```

### Customer Profile Section

**Visual Spec**:
```css
.customer-profile {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--wa-space-8) var(--wa-space-4) var(--wa-space-6);
  background: var(--wa-surface);
  border-radius: 0 0 var(--wa-radius-2xl) var(--wa-radius-2xl);
  box-shadow: var(--wa-shadow-sm);
}

.customer-name {
  font-size: var(--wa-text-xl);
  font-weight: var(--wa-font-bold);
  color: var(--wa-text-primary);
  margin: var(--wa-space-3) 0 var(--wa-space-1);
}

.customer-phone {
  font-size: var(--wa-text-sm);
  color: var(--wa-text-secondary);
  direction: ltr;
  margin-bottom: var(--wa-space-4);
}

.balance-breakdown {
  display: flex;
  gap: var(--wa-space-3);
  margin-top: var(--wa-space-3);
  font-size: var(--wa-text-sm);
}

.breakdown-item.debit { color: var(--wa-danger); }
.breakdown-item.credit { color: var(--wa-success); }
.breakdown-divider { color: var(--wa-border); }
```

### 12.1 CustomerActions.vue

**Purpose**: Row of 3 action buttons.

```typescript
interface Props {
  phone: string
}

interface Emits {
  'send-message': []
  'add-transaction': []
  'call': []
}
```

**Layout**:
```
+----------+  +----------+  +----------+
| [msg]    |  | [add]    |  | [call]   |
| رسالة    |  | معاملة   |  | اتصال    |
+----------+  +----------+  +----------+
```

Each button:
- Width: flex 1/3 with gap
- Height: 72px
- Background: `--wa-surface-secondary`
- Border-radius: `--wa-radius-md`
- Icon: 24px, `--wa-primary`
- Label: `caption-bold`, `--wa-text-secondary`
- Active: `scale(0.95)` + background darken

Container:
```css
.customer-actions {
  display: flex;
  gap: var(--wa-space-3);
  padding: var(--wa-space-4);
}
```

### 12.2 BalanceSparkline.vue

```typescript
interface Props {
  transactions: Transaction[]
  direction: BalanceDirection
}
```

**ApexCharts Config**:
```typescript
{
  chart: {
    type: 'area',
    height: 80,
    sparkline: { enabled: true },
    rtl: true
  },
  stroke: { curve: 'smooth', width: 2 },
  colors: [direction === 'DEBIT' ? '#E53935' : '#43A047'],
  fill: {
    type: 'gradient',
    gradient: { opacityFrom: 0.3, opacityTo: 0.05 }
  },
  tooltip: { enabled: false }
}
```

Container: `--wa-surface` background, `--wa-radius-md`, `--wa-shadow-xs`, margin `--wa-space-4` horizontal, padding `--wa-space-3`.

---

## 13. Transactions View

**Route**: `/transactions`
**File**: `src/views/TransactionsView.vue`

### Component Tree

```vue
<IonPage>
  <PageHeader title="المعاملات" :show-status-badge="true" />

  <IonContent :fullscreen="true">
    <IonRefresher slot="fixed" @ionRefresh="handleRefresh">
      <IonRefresherContent />
    </IonRefresher>

    <!-- Filter Bar -->
    <TransactionFilters
      v-model:types="activeTypeFilters"
      v-model:date-range="activeDateRange"
    />

    <!-- Active Filter Chips -->
    <div v-if="hasActiveFilters" class="active-filters">
      <IonChip
        v-for="filter in activeFilterChips"
        :key="filter.key"
        :color="filter.color"
        @click="removeFilter(filter.key)"
      >
        <IonLabel>{{ filter.label }}</IonLabel>
        <IonIcon :icon="closeCircle" />
      </IonChip>
      <IonButton fill="clear" size="small" @click="clearAllFilters">
        مسح الكل
      </IonButton>
    </div>

    <!-- Transaction Feed -->
    <div class="transaction-feed">
      <template v-if="loading && !transactions.length">
        <TransactionCardSkeleton v-for="i in 8" :key="i" />
      </template>

      <EmptyState
        v-else-if="!loading && filteredTransactions.length === 0"
        :icon="receiptOutline"
        :title="hasActiveFilters ? 'لا توجد معاملات مطابقة' : 'لا توجد معاملات'"
        :subtitle="hasActiveFilters ? 'جرب تغيير الفلاتر' : 'ابدأ بتسجيل المعاملات من واتساب'"
        :action-text="hasActiveFilters ? 'مسح الفلاتر' : undefined"
        @action="clearAllFilters"
      />

      <template v-else>
        <TransactionCard
          v-for="transaction in displayedTransactions"
          :key="transaction.id"
          :transaction="transaction"
          :show-customer="true"
          @tap="openTransactionActions(transaction)"
        />
      </template>

      <IonInfiniteScroll
        @ionInfinite="loadMore"
        threshold="100px"
        :disabled="!hasMore"
      >
        <IonInfiniteScrollContent loading-text="جاري التحميل..." />
      </IonInfiniteScroll>
    </div>

    <!-- FAB: Add Transaction -->
    <IonFab slot="fixed" vertical="bottom" horizontal="start">
      <IonFabButton @click="openTransactionForm">
        <IonIcon :icon="addOutline" />
      </IonFabButton>
    </IonFab>
  </IonContent>

  <!-- Action Sheet -->
  <IonActionSheet ... />

  <!-- Transaction Form Modal -->
  <TransactionForm ... />
</IonPage>
```

### 13.1 TransactionFilters.vue

**Purpose**: Row of type filter chips + date range selector.

```typescript
interface Props {
  types: TransactionType[]
  dateRange: 'all' | 'today' | 'week' | 'month'
}

interface Emits {
  'update:types': [value: TransactionType[]]
  'update:date-range': [value: string]
}
```

**Layout**:
```
+---------------------------------------------------+
| [عليه] [له] [تم دفع] [تم تحويل]  |  [اليوم v]   |
+---------------------------------------------------+
```

- Type chips: toggle on/off (multi-select), colored by type
- Date range: `IonSelect` with action-sheet interface, options: الكل, اليوم, هذا الأسبوع, هذا الشهر
- Container: sticky, background `--wa-background`, padding `--wa-space-3` `--wa-space-4`

Chip styling:
```css
.filter-chip {
  --background: var(--wa-surface);
  --color: var(--wa-text-secondary);
  border: 1.5px solid var(--wa-border);
  font-size: var(--wa-text-sm);
  font-weight: var(--wa-font-medium);
  height: 32px;
}

.filter-chip.chip-active {
  --background: var(--chip-color-bg);
  --color: var(--chip-color);
  border-color: var(--chip-color);
}
```

### 13.2 TransactionCard.vue

**Purpose**: Single transaction list item.

```typescript
interface Props {
  transaction: Transaction & { customerName?: string; customerPhone?: string }
  showCustomer: boolean  // true in Transactions view, false in Customer Detail
}

interface Emits {
  tap: [transaction: Transaction]
}
```

**Layout (with customer)**:
```
+---------------------------------------------------+
| [TypeIcon] Customer Name    [Amount]               |
|            Type Badge        #123   منذ 3 ساعات   |
|            Note text...                            |
+---------------------------------------------------+
```

**Layout (without customer)**:
```
+---------------------------------------------------+
| [TypeIcon] Type Label       [Amount]               |
|            #123             منذ 3 ساعات            |
|            Note text...                            |
|            الرصيد: 500.00 جنيه                     |
+---------------------------------------------------+
```

Styling:
- Background: `--wa-surface`
- Border-radius: `--wa-radius-md`
- Margin-bottom: `--wa-space-2`
- Padding: `--wa-space-4`
- Shadow: `--wa-shadow-xs`
- Type icon: 32px circle with tinted background matching type color
- Deleted transactions: `opacity: 0.5`, red "محذوف" badge top-left
- Tap feedback: `scale(0.98)` + `--wa-shadow-sm`

---

## 14. Settings View

**Route**: `/settings`
**File**: `src/views/SettingsView.vue`

### Component Tree

```vue
<IonPage>
  <PageHeader title="الإعدادات" />

  <IonContent :fullscreen="true">
    <IonRefresher slot="fixed" @ionRefresh="handleRefresh">
      <IonRefresherContent />
    </IonRefresher>

    <div class="settings-content">
      <!-- Connection Card (most prominent) -->
      <ConnectionCard />

      <!-- Account Info -->
      <AccountInfo />

      <!-- Server Health -->
      <section class="settings-section">
        <h3 class="section-title">حالة الخادم</h3>
        <IonList class="settings-list">
          <IonItem>
            <IonIcon slot="start" :icon="healthIcon" :color="healthColor" />
            <IonLabel>
              <h3>{{ healthStatus }}</h3>
              <p v-if="uptime">عمر الخادم: {{ uptime }}</p>
            </IonLabel>
            <IonButton slot="end" fill="clear" size="small" @click="checkHealth">
              <IonIcon :icon="refreshOutline" />
            </IonButton>
          </IonItem>
        </IonList>
      </section>

      <!-- WhatsApp Commands Reference -->
      <CommandReference />

      <!-- App Info (collapsible) -->
      <IonAccordionGroup>
        <IonAccordion value="debug">
          <IonItem slot="header">
            <IonIcon slot="start" :icon="bugOutline" />
            <IonLabel>معلومات التطبيق</IonLabel>
          </IonItem>
          <div slot="content" class="debug-content">
            <!-- Debug JSON data -->
          </div>
        </IonAccordion>
      </IonAccordionGroup>

      <!-- Actions -->
      <section class="settings-section">
        <IonButton
          expand="block"
          fill="outline"
          color="medium"
          @click="clearSession"
        >
          <IonIcon slot="start" :icon="trashOutline" />
          مسح الجلسة
        </IonButton>
      </section>
    </div>
  </IonContent>
</IonPage>
```

### 14.1 ConnectionCard.vue

**Purpose**: Main connection status display with QR code support.

```typescript
interface Props {
  // Uses connection store directly
}
```

**Connected State**:
```
+---------------------------------------------------+
|  [Green dot]  متصل                                |
|                                                    |
|  [Avatar]  Account Name                           |
|            Phone Number                            |
|                                                    |
|  [تسجيل الخروج]                                   |
+---------------------------------------------------+
```

**Disconnected State**:
```
+---------------------------------------------------+
|  [Red dot]  غير متصل                              |
|                                                    |
|  [    اتصل بواتساب    ]                           |
|                                                    |
+---------------------------------------------------+
```

**QR Ready State**:
```
+---------------------------------------------------+
|  [Amber dot]  امسح رمز QR                         |
|                                                    |
|       +------------------+                         |
|       |                  |                         |
|       |    QR Code       |                         |
|       |    Image         |                         |
|       |                  |                         |
|       +------------------+                         |
|                                                    |
|  افتح واتساب على هاتفك وامسح هذا الكود           |
+---------------------------------------------------+
```

Card styling:
```css
.connection-card {
  background: var(--wa-surface);
  border-radius: var(--wa-radius-xl);
  box-shadow: var(--wa-shadow-md);
  padding: var(--wa-space-6);
  margin-bottom: var(--wa-space-6);
}
```

### 14.2 CommandReference.vue

**Purpose**: Collapsible WhatsApp command reference.

Uses `IonAccordionGroup` with `IonAccordion`. Each command shown as an `IonItem` with:
- Command text in monospace font
- Arabic description below
- Example in code style

---

## 15. Transaction Form Modal

**File**: `src/components/transactions/TransactionForm.vue`

```typescript
interface Props {
  isOpen: boolean
  customerId?: string | null        // pre-select customer
  editTransaction?: Transaction | null  // pre-fill for edit
}

interface Emits {
  close: []
  saved: [transaction: Transaction]
}
```

### Modal Layout

```vue
<IonModal
  :is-open="isOpen"
  :breakpoints="[0, 0.75, 1]"
  :initial-breakpoint="0.75"
  handle
  @did-dismiss="$emit('close')"
>
  <IonHeader>
    <IonToolbar>
      <IonTitle>{{ isEdit ? 'تعديل معاملة' : 'إضافة معاملة' }}</IonTitle>
      <IonButtons slot="end">
        <IonButton @click="$emit('close')">إغلاق</IonButton>
      </IonButtons>
    </IonToolbar>
  </IonHeader>

  <IonContent class="ion-padding">
    <!-- Customer Selector -->
    <div class="form-field">
      <label class="field-label">العميل</label>
      <IonSelect
        v-model="form.customerId"
        :disabled="!!customerId || isEdit"
        interface="action-sheet"
        placeholder="اختر العميل"
        cancel-text="إلغاء"
      >
        <IonSelectOption
          v-for="customer in customers"
          :key="customer.id"
          :value="customer.id"
        >
          {{ customer.name || formatPhone(customer.phone) }}
        </IonSelectOption>
      </IonSelect>
    </div>

    <!-- Transaction Type -->
    <div class="form-field">
      <label class="field-label">نوع المعاملة</label>
      <IonSegment v-model="form.type" mode="ios">
        <IonSegmentButton value="DEBIT">
          <IonLabel>عليه</IonLabel>
        </IonSegmentButton>
        <IonSegmentButton value="CREDIT">
          <IonLabel>له</IonLabel>
        </IonSegmentButton>
        <IonSegmentButton value="PAYMENT_IN">
          <IonLabel>تم دفع</IonLabel>
        </IonSegmentButton>
        <IonSegmentButton value="PAYMENT_OUT">
          <IonLabel>تم تحويل</IonLabel>
        </IonSegmentButton>
      </IonSegment>
    </div>

    <!-- Amount Input -->
    <div class="form-field">
      <label class="field-label">المبلغ (جنيه)</label>
      <IonInput
        v-model="form.amount"
        type="number"
        inputmode="decimal"
        placeholder="0.00"
        :min="0.01"
        class="amount-input"
      />
    </div>

    <!-- Notes -->
    <div class="form-field">
      <label class="field-label">ملاحظات (اختياري)</label>
      <IonTextarea
        v-model="form.note"
        :rows="3"
        placeholder="أضف ملاحظة..."
      />
    </div>

    <!-- Submit Button -->
    <IonButton
      expand="block"
      :disabled="!isValid || saving"
      @click="handleSubmit"
      class="submit-button"
    >
      <IonSpinner v-if="saving" name="crescent" />
      <span v-else>{{ isEdit ? 'تعديل معاملة' : 'إضافة معاملة' }}</span>
    </IonButton>
  </IonContent>
</IonModal>
```

### Form Styling

```css
.form-field {
  margin-bottom: var(--wa-space-5);
}

.field-label {
  display: block;
  font-size: var(--wa-text-sm);
  font-weight: var(--wa-font-semibold);
  color: var(--wa-text-secondary);
  margin-bottom: var(--wa-space-2);
}

.amount-input {
  --background: var(--wa-surface-secondary);
  --border-radius: var(--wa-radius-md);
  --padding-start: var(--wa-space-4);
  --padding-end: var(--wa-space-4);
  font-size: var(--wa-text-xl);
  font-weight: var(--wa-font-bold);
  text-align: center;
  height: 56px;
}

.submit-button {
  --background: var(--wa-primary);
  --border-radius: var(--wa-radius-md);
  height: 52px;
  font-weight: var(--wa-font-semibold);
  margin-top: var(--wa-space-6);
}
```

---

## 16. Skeleton Loading Patterns

### Philosophy

Skeletons mirror the exact layout of the content they replace. They use Ionic's `IonSkeletonText` with `:animated="true"` for the pulse effect.

### CustomerCardSkeleton

```vue
<div class="customer-card-skeleton">
  <IonSkeletonText :animated="true" class="skeleton-avatar" />
  <div class="skeleton-text-group">
    <IonSkeletonText :animated="true" style="width: 60%; height: 16px;" />
    <IonSkeletonText :animated="true" style="width: 40%; height: 12px;" />
  </div>
  <IonSkeletonText :animated="true" style="width: 80px; height: 16px;" />
</div>
```

Styles:
```css
.customer-card-skeleton {
  display: flex;
  align-items: center;
  gap: var(--wa-space-3);
  padding: var(--wa-space-4);
  background: var(--wa-surface);
  border-radius: var(--wa-radius-md);
  margin-bottom: var(--wa-space-2);
}

.skeleton-avatar {
  width: 40px;
  height: 40px;
  border-radius: var(--wa-radius-full);
  flex-shrink: 0;
}

.skeleton-text-group {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-2);
}
```

### TransactionCardSkeleton

```vue
<div class="transaction-card-skeleton">
  <IonSkeletonText :animated="true" class="skeleton-icon" />
  <div class="skeleton-text-group">
    <IonSkeletonText :animated="true" style="width: 50%; height: 16px;" />
    <IonSkeletonText :animated="true" style="width: 70%; height: 12px;" />
  </div>
  <IonSkeletonText :animated="true" style="width: 60px; height: 18px;" />
</div>
```

### SummaryCardSkeleton

```vue
<div class="summary-card-skeleton">
  <IonSkeletonText :animated="true" style="width: 24px; height: 24px; border-radius: 50%;" />
  <IonSkeletonText :animated="true" style="width: 60%; height: 12px;" />
  <IonSkeletonText :animated="true" style="width: 80%; height: 20px;" />
  <IonSkeletonText :animated="true" style="width: 40%; height: 12px;" />
</div>
```

### TrendChartSkeleton

```vue
<div class="chart-skeleton">
  <IonSkeletonText :animated="true" style="width: 100%; height: 200px; border-radius: var(--wa-radius-md);" />
</div>
```

### Loading Pattern Rules

1. Show skeletons only on initial load (first fetch). Subsequent refreshes show the existing data with a pull-to-refresh spinner.
2. Show 6 customer skeletons, 8 transaction skeletons (fills visible area).
3. Summary cards: show 4 skeleton cards in the horizontal scroll.
4. Chart: single large rectangle skeleton.
5. Stagger skeleton fade-in: `animation-delay: calc(var(--i) * 50ms)` using `--i` CSS variable per item.

---

## 17. Empty States & Error States

### Empty State Variants

| Context | Icon | Title | Subtitle | Action |
|---------|------|-------|----------|--------|
| No customers (first use) | `people-outline` | لا توجد بيانات عملاء | ابدأ باستخدام أوامر المحاسبة في واتساب لتسجيل المعاملات | -- |
| No search results | `search-outline` | لا توجد نتائج | جرب البحث بكلمات مختلفة | مسح البحث |
| No transactions (customer) | `receipt-outline` | لا توجد معاملات | لا توجد معاملات لهذا العميل بعد | -- |
| No transactions (global) | `receipt-outline` | لا توجد معاملات | ابدأ بتسجيل المعاملات من واتساب | -- |
| No filtered results | `filter-outline` | لا توجد معاملات مطابقة | جرب تغيير الفلاتر | مسح الفلاتر |
| Chart no data | `bar-chart-outline` | لا توجد بيانات كافية | يحتاج الرسم البياني لبيانات شهر واحد على الأقل | -- |

### Error State Variants

| Context | Display | Content |
|---------|---------|---------|
| Network offline | IonToast (top, danger) | لا يوجد اتصال بالإنترنت |
| API 401 | IonToast (top, danger) | مفتاح API غير صالح |
| API 500 | IonToast (top, danger) | خطأ في الخادم، يرجى المحاولة لاحقاً |
| API timeout | IonToast (top, warning) | انتهت مهلة الاتصال |
| Full-page load error | EmptyState variant | Error icon + message + retry button |
| Inline load error | Error card | Compact error with retry |
| Form validation error | Inline text below field | Red text, `--wa-danger` color |
| Form submit error | IonToast (top, danger) | Specific error message |

### Error State Component (Inline)

```vue
<div class="error-state-inline">
  <IonIcon :icon="alertCircleOutline" color="danger" />
  <p class="error-message">{{ error }}</p>
  <IonButton fill="clear" size="small" @click="retry">
    <IonIcon slot="start" :icon="refreshOutline" />
    إعادة المحاولة
  </IonButton>
</div>
```

### Toast Configuration

```typescript
const showErrorToast = (message: string) => {
  toastController.create({
    message,
    duration: 4000,
    position: 'top',
    color: 'danger',
    buttons: [{ text: 'حسناً', role: 'cancel' }],
    cssClass: 'wa-toast-error'
  })
}

const showSuccessToast = (message: string) => {
  toastController.create({
    message,
    duration: 2500,
    position: 'top',
    color: 'success',
    buttons: [{ text: 'حسناً', role: 'cancel' }],
    cssClass: 'wa-toast-success'
  })
}
```

Toast styling:
```css
.wa-toast-error, .wa-toast-success {
  --border-radius: var(--wa-radius-md);
  --box-shadow: var(--wa-shadow-xl);
  font-family: var(--wa-font-family);
  font-weight: var(--wa-font-medium);
}
```

---

## 18. Dark Mode Specifications

### Approach

Use `prefers-color-scheme: dark` media query. Define dark mode overrides at the `:root` level.

### Dark Mode Token Overrides

```css
@media (prefers-color-scheme: dark) {
  :root {
    /* Backgrounds */
    --wa-background: #0F1117;
    --wa-surface: #1A1D26;
    --wa-surface-secondary: #22252E;
    --wa-border: #2E3240;
    --wa-border-light: #252832;

    /* Text */
    --wa-text-primary: #F0F1F5;
    --wa-text-secondary: #9CA3AF;
    --wa-text-tertiary: #6B7280;
    --wa-text-inverse: #1A1D26;

    /* Semantic colors (lighter variants for dark backgrounds) */
    --wa-danger: #FF6B6B;
    --wa-danger-rgb: 255, 107, 107;
    --wa-danger-bg: rgba(255, 107, 107, 0.12);

    --wa-success: #66BB6A;
    --wa-success-rgb: 102, 187, 106;
    --wa-success-bg: rgba(102, 187, 106, 0.12);

    --wa-warning: #FFA726;
    --wa-warning-rgb: 255, 167, 38;
    --wa-warning-bg: rgba(255, 167, 38, 0.12);

    --wa-info: #42A5F5;
    --wa-info-rgb: 66, 165, 245;
    --wa-info-bg: rgba(66, 165, 245, 0.12);

    /* Shadows (stronger for dark mode) */
    --wa-shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.2);
    --wa-shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 0, 0, 0.2);
    --wa-shadow-md: 0 4px 12px rgba(0, 0, 0, 0.4), 0 2px 4px rgba(0, 0, 0, 0.2);
    --wa-shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.5), 0 4px 8px rgba(0, 0, 0, 0.3);
    --wa-shadow-xl: 0 16px 48px rgba(0, 0, 0, 0.6), 0 8px 16px rgba(0, 0, 0, 0.3);

    /* Chart colors */
    --wa-chart-debt: #FF6B6B;
    --wa-chart-credit: #66BB6A;
    --wa-chart-payment-in: #42A5F5;
    --wa-chart-payment-out: #FFA726;
    --wa-chart-grid: #2E3240;
    --wa-chart-label: #6B7280;

    /* Primary adjustments */
    --wa-primary: #25D366;
    --wa-primary-rgb: 37, 211, 102;
    --wa-primary-dark: #1B8A5A;
  }

  /* Ionic overrides */
  ion-content {
    --background: var(--wa-background);
  }

  ion-card {
    --background: var(--wa-surface);
  }

  ion-toolbar {
    --background: var(--wa-surface);
  }

  ion-tab-bar {
    --background: var(--wa-surface);
    --border: 1px solid var(--wa-border);
  }

  ion-searchbar {
    --background: var(--wa-surface-secondary);
  }

  ion-segment {
    --background: var(--wa-surface-secondary);
  }

  ion-item {
    --background: var(--wa-surface);
  }

  ion-list {
    --background: transparent;
  }
}
```

### Dark Mode Rules

1. The header toolbar keeps its green color in both modes (brand identity).
2. Cards use `--wa-surface` (slightly lighter than background) to float above `--wa-background`.
3. Semantic colors shift to lighter variants for sufficient contrast on dark backgrounds.
4. Shadow opacity increases significantly in dark mode.
5. Tinted backgrounds (e.g., `--wa-danger-bg`) increase opacity from 8% to 12%.
6. Borders become more subtle (darker shade).
7. Charts get darker grid lines and lighter data colors.

---

## 19. Responsive Breakpoints

### Breakpoint Scale

| Name | Min Width | Typical Device |
|------|-----------|----------------|
| `xs` | 0px | Small phones (320-375px) |
| `sm` | 576px | Large phones (376-575px is default) |
| `md` | 768px | Tablets (portrait) |
| `lg` | 1024px | Tablets (landscape), small laptops |

### Responsive Behaviors

| Element | Phone (< 576px) | Large Phone (576-767px) | Tablet+ (768px+) |
|---------|-----------------|------------------------|-------------------|
| Summary Cards | Horizontal scroll, 150px each | Horizontal scroll, 160px each | Grid layout, 4 equal columns |
| Customer List | Full-width cards | Full-width cards | Max-width 720px centered |
| Transaction List | Full-width cards | Full-width cards | Max-width 720px centered |
| Charts | 100% width, 200px height | 100% width, 240px height | Max-width 720px, 280px height |
| Customer Detail | Full page | Full page | IonModal (large breakpoint) |
| Transaction Form | Sheet modal (75% height) | Sheet modal (75% height) | Center modal (500px wide) |
| Tab Bar | 56px, icons + small labels | 56px, icons + labels | 64px, larger labels |
| Header | 56px height | 56px height | 64px height |
| Page padding | 16px horizontal | 16px horizontal | Auto (centered content) |
| FAB | 56px, bottom-left | 56px, bottom-left | 56px, bottom-left |
| Action Buttons (Detail) | 3 equal columns | 3 equal columns | 3 equal with max-width |
| Settings | Full-width sections | Full-width sections | Max-width 720px centered |
| QR Code | 220px square | 250px square | 280px square |

### Media Query Usage

```css
/* Phone-only styles */
@media (max-width: 575px) {
  .summary-card { flex: 0 0 150px; }
}

/* Tablet and up */
@media (min-width: 768px) {
  .page-content {
    max-width: 720px;
    margin: 0 auto;
  }

  .summary-cards-scroll {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    overflow-x: visible;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .page-content {
    max-width: 960px;
  }
}
```

---

## 20. Accessibility Requirements

### ARIA Attributes

| Element | ARIA |
|---------|------|
| Search bar | `aria-label="البحث"` |
| Segment | `role="tablist"`, each button `role="tab"` (Ionic handles this) |
| Customer card | `role="button"`, `aria-label="عرض تفاصيل [اسم العميل]"` |
| Transaction card | `role="button"`, `aria-label="[نوع المعاملة] [المبلغ]"` |
| FAB | `aria-label="إضافة معاملة"` |
| Status badge | `aria-label="حالة الاتصال: [متصل/غير متصل]"` |
| Balance display | `aria-label="الرصيد: [المبلغ] [الاتجاه]"` |
| Modal close button | `aria-label="إغلاق"` |
| Refresh button | `aria-label="تحديث"` |
| Error toast | `aria-live="assertive"` |
| Loading states | `aria-busy="true"`, `aria-label="جاري التحميل"` |
| Empty states | `role="status"` |
| Infinite scroll | `aria-label="تحميل المزيد"` |

### Touch Targets

- Minimum size: 44x44px for all interactive elements
- Customer cards: full-width tap area, min-height 64px
- Transaction cards: full-width tap area, min-height 72px
- Chips: min-height 32px, min-width 44px
- FAB: 56x56px
- Tab buttons: full tab width, 56px height

### Color Contrast

All text meets WCAG AA standards:
- `--wa-text-primary` on `--wa-background`: 12.5:1 (light), 11.2:1 (dark)
- `--wa-text-secondary` on `--wa-background`: 4.7:1 (light), 4.5:1 (dark)
- `--wa-danger` on `--wa-surface`: 4.8:1 (light), 5.1:1 (dark)
- `--wa-success` on `--wa-surface`: 4.5:1 (light), 4.8:1 (dark)
- Semantic colors always paired with text labels and icons, never color-only indicators

### Keyboard & Screen Reader

- Tab order follows visual flow (RTL: right to left, top to bottom)
- Focus visible with `outline: 2px solid var(--wa-primary); outline-offset: 2px;`
- Skip link available for main content
- All modals trap focus when open
- `prefers-reduced-motion: reduce` disables all animations

---

*End of UI/UX Implementation Plan*
