---
name: Subharup Biswas
description: Personal engineering portfolio with light and dark themes.
colors:
  accent-primary: "#0967c5"
  accent-primary-dark: "#58b6ff"
  action: "#106bd7"
  action-hover: "#0756ae"
  action-dark: "#55b5ff"
  action-hover-dark: "#86caff"
  on-action-dark: "#041326"
  bg-main: "#f8fafc"
  bg-main-dark: "#060b14"
  surface: "#ffffff"
  surface-dark: "#0b1422"
  text-main: "#0f172a"
  text-main-dark: "#f5f8ff"
  text-sub: "#49596e"
  text-sub-dark: "#a8b8ce"
  border-color: "#e2e8f0"
  border-color-dark: "#1d2a3c"
typography:
  display:
    fontFamily: "Space Grotesk Variable, sans-serif"
    fontSize: "clamp(4rem, 7.1vw, 6rem)"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Space Grotesk Variable, sans-serif"
    fontSize: "clamp(1.65rem, 2.7vw, 2.35rem)"
    fontWeight: 700
    lineHeight: 1.18
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Space Grotesk Variable, sans-serif"
    fontSize: "1.29rem"
    fontWeight: 650
    lineHeight: 1.3
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Inter Variable, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "Inter Variable, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.42857
rounded:
  tag: "6px"
  control: "9px"
  field: "12px"
  project: "15px"
  panel: "16px"
spacing:
  icon: "10px"
  compact: "14px"
  grid: "20px"
  inset: "22px"
  spacious: "24px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    typography: "{typography.label}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.action-hover}"
  button-primary-dark:
    backgroundColor: "{colors.action-dark}"
    textColor: "{colors.on-action-dark}"
  button-primary-dark-hover:
    backgroundColor: "{colors.action-hover-dark}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.control}"
    typography: "{typography.label}"
    padding: "12px 24px"
  contact-field:
    rounded: "{rounded.field}"
    padding: "12px 16px"
  navigation:
    textColor: "{colors.text-sub}"
    height: "76px"
  technology-tag:
    rounded: "{rounded.tag}"
    padding: "6px 12px"
  project-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.project}"
---

# Design System: Subharup Biswas

## Overview

**Creative North Star: "The Kolkata network map"**

The globe traces routes from Subharup’s home city. Project illustrations use the same fine lines and points to show what the software does.

Large, tightly set headings give the page a clear reading order. Short descriptions and familiar controls keep the work easy to scan.

**Key Characteristics:**

- Sky blue on slate or midnight
- Copper SB lettering framed by intricate blue swirls
- Geographic detail and technical diagrams
- Compact controls with visible keyboard focus

## Colors

### Primary

Sky blue marks the surname, links, icons and current page. Filled actions use a separate blue with white lettering in light mode and deep navy lettering in dark mode.

### Neutral

Ice gray and midnight form the page backgrounds. White and blue-black panels sit one shade above them. Use the softer slate text for descriptions and metadata.

**The Theme Pair Rule.** Switch text, surfaces, borders and accents together. The dark theme uses the matching dark variants.

## Typography

Use Space Grotesk for the wordmark, name, section headings and project titles. On phones the name scales with `clamp(3.5rem, 15vw, 5rem)`. Inter carries prose and controls. Use monospace for technical tags and counts.

**The Reading Width Rule.** Keep introductory copy within 47 characters per line and profile copy within 54.

## Layout

Center content at 88% width with a 1216px cap. The introduction splits 48/52 between text and globe. Featured work uses three columns with a 20px gap. Below 768px, use 89% width and stack the sections in reading order.

## Elevation & Depth

Project cards and actions sit flat. Thin borders separate surfaces. A fading grid and blue light give the globe depth. A dark backdrop isolates dialogs.

## Shapes

Controls have tighter corners than panels. Clip artwork to the project card. Use circles for the portrait and status dots.

## Components

- **Actions.** Pair a solid primary button with a bordered secondary action. Both are at least 48px tall. On hover, change the fill on primary actions and accent the text and border on secondary actions.
- **SB emblem.** Use `assets/sb-copper.png` as the master for the header, browser and app icons, and social previews. Preserve the copper letterforms and blue swirls in both themes. In the header, place the circular emblem before the lowercase wordmark with a sky blue `.com`. Size the emblem at 48px with a 9px gap, reducing to 38px with a 6px gap below 768px.
- **Navigation.** The fixed header underlines the current page. Below 1024px, switch to a menu. Below 768px, reduce header height to 64px. Search opens with Ctrl or Command plus K.
- **Projects.** Lead with a diagram, then the title, summary and up to three technologies. Separate the links with a rule. At card widths of 308px or less, reduce side insets from 22px to 14px and move the case study to its own row.
- **Technical tags.** Use small blue-tinted tags for project detail pages. Keep the technology list on overview cards inline.
- **Contact.** Place labels above lightly filled fields. Change the border to sky blue on focus and red on error.
- **Globe.** Support dragging and arrow keys. Group the route selector with recenter and playback controls. Highlight the selected route in amber, name both cities in the caption and label the round trip as an estimate.
- **Response times.** Show measured HTTP samples separately from route estimates. Pair each blue bar with its numeric reading and report the median in text.

## Do's and Don'ts

- **Do** label example data in diagrams.
- **Do** retain direct links to source, demos and case studies where available.
- **Don't** require motion or a pointer to explore the work.
- **Don't** rely on the availability dot alone to communicate status.
