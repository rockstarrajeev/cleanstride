# CleanStride — Walk Tracking App
### Antigravity Prompt Specification

> Generated from Google Stitch designs · 5 screens · Flutter target

---

## 🎨 Design System

### Color Palette

| Token | Hex | Usage |
|---|---|---|
| `primary` | `#AAFF00` (lime green) | CTAs, active route lines, titles |
| `accent` | `#00E5CC` (cyan/teal) | Live stats, step counts, distance values |
| `background` | `#0A0A0A` | App-wide dark background |
| `surface` | `#1A1A1A` | Cards, bottom sheets, list tiles |
| `surface-variant` | `#242424` | Secondary cards, input fields |
| `text-primary` | `#FFFFFF` | Headings, body |
| `text-secondary` | `#9E9E9E` | Labels, subtitles |
| `map-route` | `#AAFF00` | Active walk polyline on map |
| `map-route-summary` | `#00E5CC` | Completed walk polyline in summary/history |

### Typography

- **Font**: System default (SF Pro on iOS design reference; use `Roboto` or `Inter` in Flutter)
- **App Title / Hero Numbers**: Bold, large (48–64sp)
- **Section Headers**: Bold, 28–32sp, `primary` color
- **Card Titles**: SemiBold, 18sp, white
- **Labels**: Regular, 13–14sp, `text-secondary`
- **Stats**: Bold, 36–48sp, `accent` color

### Shape & Elevation

- Cards: `BorderRadius.circular(16)`
- Primary buttons: `BorderRadius.circular(32)` (pill shape)
- Input fields: `BorderRadius.circular(12)` with thin white border
- Map container: `BorderRadius.circular(12)`
- Elevation: minimal — use dark surfaces instead of shadows

### Iconography

- App logo: Shoe/sneaker icon in `primary` lime green, with a motion trail
- Google sign-in: Standard Google `G` logo
- Back navigation: `<` chevron, top-left
- Sharing: People/group icon (outlined)
- Sync: Checkmark circle in `primary`

---

## 📱 Screens

---

### Screen 1 — Onboarding / Authentication

**Route**: `/` or `/auth`

#### Layout

- Full-screen dark background (`#0A0A0A`) with a subtle **topographic map contour pattern** as a low-opacity texture overlay (opacity ~0.15, lines in `#1E1E1E`)
- Vertically centered content, no app bar

#### Elements (top → bottom)

1. **App Logo** — Animated sneaker/shoe icon in `primary` (#AAFF00), ~80×80dp, centered
2. **App Name** — `"CleanStride"`, bold italic, ~40sp, `primary` color, centered
3. **Spacing** — ~48dp
4. **Google Sign-In Button**
   - Full-width pill button, `background: primary (#AAFF00)`, `text: #000000`
   - Google `G` logo on the left
   - Label: `"Sign in with Google"`, bold, 16sp, black
   - Has a soft glowing halo effect around it (box shadow in `primary` at low opacity)
5. **Group Invite Code Input**
   - Full-width rounded input field, dark fill, thin white border
   - Placeholder: `"Enter Group Invite Code"`, 16sp, `text-secondary`
   - Trailing arrow `→` icon in white
6. **Spacing** — ~32dp
7. **Footer text** — `"Don't have an account? Sign up."`, centered, 14sp, `text-secondary`; `"Sign up"` is a tappable link in white

#### Interactions

- Tapping Google button → trigger Google OAuth flow
- Typing invite code + tapping `→` → validate code and join group
- Tapping "Sign up" → navigate to registration screen (not in scope of these designs)

#### Notes

- The topographic texture must be `non-interactive` (pointer events passthrough)
- The lime glow around the sign-in button should animate subtly (pulse effect, ~2s loop)

---

### Screen 2 — Active Walk Tracker

**Route**: `/walk/active`

#### Layout

- No bottom navigation bar during active walk (full-focus mode)
- Top bar + Map (60% height) + Stats bottom sheet (40% height)

#### Elements

**App Bar**
- Title: `"Current Walk: [Walk Name]"` — white, SemiBold, 16sp
- e.g. `"Current Walk: Central Park Loop"`
- Transparent background, no elevation

**Map View (upper portion)**
- Full-width dark-themed map (Google Maps or OpenStreetMap with dark style)
- Active walk **polyline** drawn in `primary` (#AAFF00), thick stroke (~5dp), glowing effect
- **User avatars** (initials-based circles) placed on the map at each participant's current location:
  - Circle background: `primary` (#AAFF00)
  - Text: initials, black, bold (e.g. `"A.C."`, `"M.L."`)
- **"Sharing 👥"** badge — top-right of map, dark pill with icon, indicates live sharing is active

**Stats Bottom Sheet (non-dismissible)**
- Background: `surface` (#1A1A1A), top rounded corners (16dp)
- Pull indicator bar at top center (small grey pill)
- Layout:

```
┌──────────────────────────────────────┐
│  ▬▬  (pull handle)                   │
│                                      │
│  Total Steps                         │
│  12,450          (cyan, 52sp bold)   │
│                                      │
│  Distance (km)     Pace (min/km)     │
│  8.5               6'30"             │
│  (cyan, 36sp)      (cyan, 36sp)      │
│                                      │
│                    [⏸⏹] FAB button   │
└──────────────────────────────────────┘
```

- **Pause/Stop FAB**: Circular, `primary` lime, bottom-right, contains pause `⏸` and stop `⏹` icons side-by-side

#### Interactions

- Stats update in real-time via location + pedometer sensor stream
- Tapping FAB pause → pauses tracking, icon changes to play `▶`
- Tapping FAB stop → navigates to Walk Summary screen
- Map pans to follow user's current location

---

### Screen 3 — Walk Summary

**Route**: `/walk/summary`

#### Layout

- No navigation bar
- Scrollable single column
- Centered title at top, map snapshot, 2×2 stat grid, sync indicator, CTA button

#### Elements

**Title**
- `"Walk Summary"`, bold, 24sp, `primary` (#AAFF00), centered

**Map Snapshot**
- Rounded card (radius 12), ~220dp tall
- Shows the completed walk route as a **polyline** in `accent` (#00E5CC)
- Start marker: hollow circle (grey pin icon)
- End marker: solid dot or standard map pin
- Map is static/non-interactive (snapshot)

**Stats Grid (2 columns × 2 rows)**

| Left | Right |
|---|---|
| Total Time | Distance |
| `45:32` | `3.5 km` |
| Steps | Average Pace |
| `5,280` | `12:45 /km` |

- Each cell: label in `text-secondary` (13sp), value in `accent` (38sp bold)
- Separated by thin dividers (horizontal + vertical cross)

**Sync Status**
- Centered row: `✓` checkmark circle (primary color) + `"Data synced to your group"` (14sp, white)

**Done Button**
- Full-width pill, `primary` (#AAFF00) background, black text bold
- Label: `"Done"`
- Navigates to History or Home

#### Interactions

- Tapping Done → pop to History or Dashboard
- No editing of walk data on this screen

---

### Screen 4 — Past Walks History

**Route**: `/history`

#### Layout

- App bar with back `<` chevron (no title in app bar)
- Scrollable list view

#### Elements

**Header Section**
- `"History"`, bold, 36sp, `primary` lime, top-left
- Two aggregate stats side by side:
  - Left: `152.4 km` (large, bold, `primary`) + `"Total monthly distance"` label below
  - Right: `194,500` (large, bold, `primary`) + `"Total steps"` label below

**Walk History List**
Each list item is a card (`surface` background, radius 16, subtle border):

```
┌────────────────────────────────────────┐
│  [Map    ]  Walk Name         X.X km   │
│  [Thumb  ]  Date              (accent) │
│             X,XXX steps                │
└────────────────────────────────────────┘
```

- **Map thumbnail**: ~64×64dp, rounded (radius 8), dark map with `accent` route polyline
- **Walk Name**: SemiBold, 16sp, white (e.g. `"Riverfront Stroll"`)
- **Date**: 13sp, `text-secondary` (e.g. `"Oct 24, 2023"`)
- **Steps**: 13sp, `text-secondary` (e.g. `"8,321 steps"`)
- **Distance**: Bold, 18sp, `accent` (#00E5CC), right-aligned (e.g. `"5.8 km"`)

**Sample Data** (for design/demo):

| Walk Name | Date | Steps | Distance |
|---|---|---|---|
| Riverfront Stroll | Oct 24, 2023 | 8,321 | 5.8 km |
| Central Park Loop | Oct 22, 2023 | 10,105 | 7.2 km |
| Morning Commute | Oct 20, 2023 | 6,450 | 4.5 km |
| Grocery Run | Oct 19, 2023 | 2,890 | 2.1 km |
| Evening Walk | Oct 18, 2023 | 7,760 | 5.4 km |

#### Interactions

- Tapping any walk card → opens detailed walk view (not in scope of these designs)
- Scroll is vertical, infinite/paginated

---

### Screen 5 — Group Leaderboard

**Route**: `/leaderboard`

#### Layout

- App bar with `< Back` (left), title `"Group Leaderboard"` (center, `primary` color)
- Section header `"Today's Progress"`
- Scrollable ranked list

#### Elements

**App Bar**
- Back: `"< Back"` text button, white
- Title: `"Group Leaderboard"`, `primary` (#AAFF00), SemiBold

**Section Header**
- `"Today's Progress"`, bold, 22sp, `primary`

**Leaderboard Items**
Each item is a full-width card, `surface` background, radius 16:

```
┌─────────────────────────────────────────┐
│  (A)   Alex Chen    12,450 Steps        │
│                     | 5.8 mi            │
└─────────────────────────────────────────┘
```

- **Avatar circle**: ~56dp, outlined with `accent` (#00E5CC) ring, dark fill, white initial letter (bold, 22sp)
- **Name**: SemiBold, 18sp, white (first + last name stacked or inline)
- **Steps count**: Bold, 20sp, `accent` (#00E5CC)
- **Distance**: 13sp, `text-secondary` (e.g. `"| 5.8 mi"`)
- No explicit rank number shown — rank implied by order

**Sample Data**:

| Rank | Name | Steps | Distance |
|---|---|---|---|
| 1 | Alex Chen | 12,450 | 5.8 mi |
| 2 | Bella Davis | 10,200 | 4.5 mi |
| 3 | Chris Kim | 9,800 | 4.3 mi |
| 4 | David Lee | 8,100 | 3.6 mi |
| 5 | Eva Patel | 7,500 | 3.3 mi |

#### Interactions

- Back button → pop to previous screen
- Tapping a user card → (optional) view their profile or recent walks

---

## 🗺️ Navigation Structure

```
/auth (Onboarding)
  └─→ /home (Dashboard — not in designs, inferred)
        ├─→ /walk/active  (Active Walk Tracker)
        │       └─→ /walk/summary  (Walk Summary)
        │                └─→ /history
        ├─→ /history  (Past Walks History)
        └─→ /leaderboard  (Group Leaderboard)
```

---

## ⚙️ Core Flutter Packages (Recommended)

| Feature | Package |
|---|---|
| Maps | `google_maps_flutter` or `flutter_map` (OpenStreetMap, free) |
| Location/GPS | `geolocator` |
| Step counting | `pedometer` |
| Google Auth | `google_sign_in` + `firebase_auth` |
| Local DB | `sqflite` or `hive` |
| State management | `riverpod` or `bloc` |
| Route polylines | Built into maps packages |
| Charts (optional) | `fl_chart` |

---

## 📋 Data Models

```dart
class WalkSession {
  final String id;
  final String name;
  final DateTime startTime;
  final DateTime? endTime;
  final int steps;
  final double distanceKm;
  final double avgPaceMinPerKm;
  final List<LatLng> routePoints;
  final bool syncedToGroup;
}

class GroupMember {
  final String id;
  final String displayName;
  final String initials;
  final int todaySteps;
  final double todayDistanceMi;
  final LatLng? currentLocation; // for live sharing
}
```

---

## 🔌 Permissions Required (Android)

```xml
<!-- AndroidManifest.xml -->
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"/>
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION"/>
<uses-permission android:name="android.permission.ACTIVITY_RECOGNITION"/>
<uses-permission android:name="android.permission.FOREGROUND_SERVICE"/>
<uses-permission android:name="android.permission.INTERNET"/>
```

---

## 🗒️ Additional Notes for Generation

- All screens use a **dark-only** theme — no light mode variant
- The map should use a **dark style** (Google Maps `MapType.normal` with dark JSON style, or OSM dark tile layer)
- Live walk tracking should run as a **foreground service** so it persists when the app is backgrounded
- The topographic pattern on the auth screen is a **decorative SVG/Canvas overlay**, not an actual map
- Group features (invite code, leaderboard, sharing) imply a **backend API** — use Firebase Firestore or a custom REST API
- Step counter should fall back to accelerometer-based counting if `ACTIVITY_RECOGNITION` is denied
