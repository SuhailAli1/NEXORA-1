"Use the two attached reference images as the exact visual blueprint to completely redesign the UI, layout, styling, and background of our existing application. Do NOT remove, break, or alter any existing functionality, data bindings, API calls, state management, event handlers, or routing. Re-skin and restructure the frontend components so they match the reference images while keeping 100% of the current logic working seamlessly.

1. Global Theme, Background & Glassmorphism
Cosmic Background: Set a fixed, full-viewport background matching the reference images: a deep pitch-black space backdrop featuring a realistic, textured, cratered dark moon/planet curving across the upper-right quadrant, paired with subtle, glowing crimson/red volcanic nebula light accents along the bottom-left and bottom edges. Ensure the background remains fixed while cards scroll over it.

Frosted Glass Cards (Glassmorphism): Every card, navigation pill, and container must use semi-transparent dark glass (background: rgba(15, 15, 18, 0.62), backdrop-filter: blur(20px)), rounded corners (border-radius: 22px to 26px), and a crisp, subtle hairline border (1px solid rgba(255, 255, 255, 0.12)).

Color Palette & Typography:

Font: Clean geometric sans-serif (like Inter or Plus Jakarta Sans) for UI elements, paired with a bold classic serif for the top-left brand logo (J).

Primary Text: Crisp white (#FFFFFF).

Secondary/Muted Text: Soft cool gray (#9CA3AF / rgba(255, 255, 255, 0.6)).

Accent & Glow Color: Warm crimson-coral (#E15B48 / #D94E3B). Use soft radial crimson glows behind active sidebar icons, notification badges, chart highlights, and the top-right featured card.

2. Persistent Navigation Shell (Both Views)
Left Floating Vertical Sidebar:

A tall, narrow, rounded vertical glass pill (width: ~68px) floating on the far left with outer padding.

Top: Bold white serif logo mark (J).

Middle: Vertically stacked minimal outline icons (Home/Dashboard, User/Profile, Transfer/Activity, Document, Bar Chart, Calendar, Folder, Mail with red notification dot, Settings gear). The active route's icon sits inside a rounded square container (border-radius: 12px) with a warm crimson radial glow behind it and a solid white icon.

Bottom: A vertical pill toggle housing Sun (light) and Moon (dark) theme icons, with the active moon icon highlighted in a white circle.

Top Header Bar:

Left Section: Dynamic header text. On the Dashboard view, display a muted greeting ("Good morning,"), large bold white user name with wave emoji ("Md Ahetesan 👋" or dynamic user name), and a muted subtitle ("Let's continue your learning journey"). On sub-pages (like Profile), display category label ("Profile"), page title ("My Profile"), and breadcrumb ("Dashboard > Profile").

Center Section: A floating horizontal glass pill navigation bar containing the primary tabs (Dashboard, Speaking, Progress, Courses — mapped to existing routes). The active tab has a slightly darker inner pill background with a subtle white/gray border.

Right Section: Two circular glass icon buttons (44px x 44px) for Search and Notifications (with a red numeric badge 3), followed by a circular user profile avatar with a small downward chevron dropdown trigger.

3. View 1: Main Dashboard Layout (Reference Image 1)
Organize the main dashboard canvas into a 2-column asymmetric Bento grid (Left column ~66% width, Right column ~34% width):

Left Column — Top: Main Analytics Card (Performance Chart)

Header: Title "Performance Chart" and subtitle "Track results and watch your progress rise" on the left. On the right, a segmented glass pill switcher (Week | Month | Year with Month active) and a circular expand icon button (↗).

Legend: Horizontal dot indicators for Theory (white), Practice (coral/red), and Lexicon (gray).

Chart Visualization: Smooth dual-line spline chart (one crisp white curve, one warm coral-red curve) with fine vertical gradient drop-lines extending down to the X-axis (Jan through Aug).

Floating Tooltip Card: A frosted dark glass popover card hovering over the active data point showing bold white +24% and muted subtext "Recent Lessons this week: 23", connected to the curve with glowing white and red node dots and a dashed vertical line.

Left Column — Bottom Split Row (Two Equal 50/50 Cards):

Bottom-Left Card (Student Progress): Header with title, subtitle "Weekly learning activity", and a dark rounded dropdown pill ("Last Month ⌄"). Below, display progress rows (e.g., Finished Lessons 65/100%, Ongoing Lessons 38/100%) using thick horizontal pill-shaped tracks (height: 24px, border-radius: 8px) filled with a smooth white-to-light-gray gradient bar.

Bottom-Middle Card (Friends Score): Header with title, subtitle "See how you rank among friends", and dropdown pill ("Last Week ⌄"). Below, display user leaderboard rows with circular avatars, names (Sophia Bennett, Jack Brown, Charlotte Anderson), thin horizontal white progress bars, and large right-aligned percentage figures (57%, 42%, 84%).

Right Column — Full-Height Sidebar Card (Select a course):

Outer glass container with header "Select a course", subtitle "Start learning today.", and top-right circular expand button (↗).

Inside, stack 3 rounded interactive sub-cards:

Top Featured Card: Subtle warm crimson gradient glow coming from the top edge, bold title ("Expand Your English Vocabulary"), subtitle ("Learn new useful words"), top-right circular bookmark icon button, bottom-left calendar icon + date ("Nov 22, 2024"), and bottom-right dark pill CTA button ("Join Now →").

Second & Third Cards: Same layout and interactive controls ("Build Strong Grammar Skills", "Master Everyday Conversations") in clean dark glass without the top red highlight.

4. View 2: Profile & Sub-Pages Layout (Reference Image 2)
When navigating to the Profile tab or secondary views, use this structured layout:

Top Hero Banner Card: Full-width frosted glass card with a large circular user avatar on the left (with a floating pencil edit button on its bottom-right edge), user name + verified badge, "Premium Member" tag, short bio paragraph, email and join-date icon rows, a top-right "Edit Profile" glass button, and three large centered stat blocks on the right (12 Courses Enrolled, 48 Lessons Completed, 87% Overall Progress).

Bottom 3x2 Card Grid (6 Equal Glass Cards):

Row 1:

Account Overview: Key-value rows with icons (Membership Plan: Premium in coral-red, Member Since, Plan Renews, Payment Method with card icon) + full-width bottom button "Manage Subscription →".

Learning Statistics: Header with "This Month ⌄" dropdown, 4 mini inner glass stat tiles (24 Lessons Completed, 18h 32m Time Spent, 7 Courses In Progress, 92% Avg. Score), and a compact "Weekly Activity" dual-line sparkline chart (Mon–Sun) underneath.

Achievements: Header with coral-red "View All" link, and 3 badge rows with circular outline icons, achievement titles, descriptions, and right-aligned dates.

Row 2:
4. Personal Information: Header with "Edit" pill button and clean 2-column label/value rows (Full Name, Email Address, Country, Language, Timezone, Bio).
5. Preferences: Header with "Edit" pill button and interactive setting rows with icons and right chevrons (Email Notifications: Enabled >, Push Notifications: Enabled >, Dark Mode: Enabled >, Language: English >, Privacy Setting: Manage >).
6. Recent Activity: Header with coral-red "View All" link and a timeline list of recent user actions with circular icons and relative timestamps ("2 hours ago", etc.).

5. Execution Rules
Wire every button, dropdown filter, tab switcher, search bar, notification bell, theme toggle, and card action directly to our existing state/functions.

Ensure responsive behavior so the Bento grid stacks cleanly on smaller screens while preserving the exact desktop layout shown in the reference images."