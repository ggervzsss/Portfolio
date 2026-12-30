# Project screenshots

The portfolio serves 31 WebP images from `public/assets/projects` at their original capture dimensions. The names, scores and transactions come from local test data. The original PNGs are stored separately.

| Project | Source revision | How the screens were captured |
| --- | --- | --- |
| [TANAW](https://github.com/ggervzsss/TANAW/tree/2b3505a05f70441386a341a9546a78ef4e6f3d21) | `2b3505a` | Chromium ran both the Vite web client and the Electron renderer in the repository’s renderer-only mode. The cover pairs two captures of the portal sign-in page at 1440 × 960 and 412 × 892 CSS pixels. The dashboard and camera views use the desktop design tests. The web view uses the enterprise reports fixtures and test WebSocket. The camera view is synthetic. |
| [Gasta 0.20.1](https://github.com/ggervzsss/Gasta/tree/1e4de3f45a7c94ad3bd9cd48e8288ceab58d02a2) | `1e4de3f` | A local Robolectric test renders Gasta’s Kotlin and Jetpack Compose panels with native graphics, the app theme, and a disposable ledger based on the repository’s SampleLedger. These captures show the app content without an Android status bar or device frame. |
| [Brownford University Portal](https://github.com/ggervzsss/Brownford-University-Portal/tree/60fb959ab9734e02e9312afbd79c651de995117e) | `60fb959` | Chromium ran the Vite frontend against the Java 21 Spring Boot service and a separate PostgreSQL 17 container. The sign-in, student, faculty and administrative screens use Brownford’s fictional demonstration accounts. The grading example is an unsaved draft. |
| Teamy | `596e894` | The Vite client shows the task board in Kanban and table views. Local API fixtures give the fictional Cycleways team twelve tasks and six members. |
| LOCKD | `edf290b` | The Compose home screen uses the app’s quest, focus summary, theme and navigation components with an in-memory history of study sessions. |
| Dendy AI | Private | The Vite client renders a presentation report, mobile summary and question review with fictional session data. Scores are examples. No camera, microphone, actual manuscript or inference service was used. |
| Coffee St | Private | The React storefront renders the Menu page with six local product listings. The photos come from the project assets. The prices are illustrative. |
| [Navi 1.11.2](https://github.com/ggervzsss/Navi/tree/cecc313bab275614aab79e95aa477cd62c7f987d) | `cecc313` | The Android test renders SetupScreen, NaviButton and FanMenu together with the default Mocha glass theme. Test state supplies the enabled controls. The host does not use a live accessibility service. |
| Priva | `78f1e6e` | The Compose test follows the project’s home-screen tests. The entries are invented and exist only in a disposable UI session. |

## Capture environment

Chromium rendered the desktop and mobile web layouts. Teamy, Coffee St and Dendy AI used local browser fixtures for their API responses. No live accounts were accessed. The private projects have no repository links in the portfolio.

The Android captures use native graphics in Robolectric on Android 15 at 412 × 892 dp and 3× density. They show the app UI without system bars. The local test harnesses for LOCKD, Navi and Priva use Kotlin 2.5, Compose BOM 2026.12 and the Android 37.1 compilation SDK. Platform services and other nonvisual production features are outside these captures. No physical phone was used.

## Updating the gallery

1. Capture the actual app at high resolution using fictional data. Check names, balances, contacts and camera images before sharing.
2. Save each original separately. Put a WebP copy with the original dimensions under `public/assets/projects`.
3. In `src/data/gallery.ts`, set the filename, tab label and description. The first tab is the main cover image. Responsive sites pair it with the file ending in `-mobile`. Android projects pair the first two views, with a third for Gasta.
4. Check the default and illustrated covers, the project index, both portfolio views and the enlarged screenshots. Update the expected covers in `tests/portfolio.spec.ts` when changing the set.
