# UI reference

What the three screens in `references/` show, and what askit takes from each.
Read with [NO_AI_SLOP.md](../NO_AI_SLOP.md); where they disagree, NO_AI_SLOP.md wins.

## Screens

### IMG_2392.webp: knowledge base, dark (primary reference)

Three columns inside one window.

| Region | Width (at 1600px) | Contents |
| --- | --- | --- |
| Sidebar | ~310px | User switcher at top; WORKSPACE group (Home, Team); PROJECTS group with nested children shown by a thin tree line; TAGS group with coloured dots; Settings pinned to the bottom. |
| Main | ~540px | "Upload Knowledge" heading; dashed drop zone with an upload icon, a one-line instruction and accepted types; breadcrumb (Home › Knowledge Base) with a grid/list toggle and a primary "Add New" button; file table with FILE NAME, STATUS, ADDED, SIZE columns. |
| Assistant | ~590px | Header with a round icon, title and a green "RAG Active" status; message list (assistant left in bordered bubbles, user right in filled accent bubbles with an avatar); inline file citations in accent colour; timestamp under each message; composer pinned to the bottom with a send button; a one-line disclaimer under it. |

Visual details:

- Background near-black; panels separated by 1px borders, not shadows.
- One accent: a saturated blue for the active nav item, primary button, user
  bubbles and send button.
- Status badges are small pills with a tinted fill and a matching border:
  green "Indexed", amber "Processing".
- File rows are bordered cards with a tinted file-type icon on the left.
- Section labels in the sidebar are small uppercase grey text.
- Type is a neutral sans (Inter-like). Headings ~17px semibold, body 14–15px,
  meta 12px.
- Radii: ~8–10px on controls and rows, ~16px on the window.

### IMG_2391.webp: the same screen, light

Same layout and components as IMG_2392 in a light theme with a charcoal
accent. Confirms the structure is theme-independent. askit ships dark first;
the token set in `app/globals.css` keeps a light theme possible later.

### IMG_2390.webp: dashboard, dark purple

A different product ("Agent.ai"): icon rail plus labelled sidebar, a card grid
of topics, a promo banner, and a feed of blog posts.

Taken from it:

- A collapsible sidebar with clear groups and a profile block at the bottom.
- Card tiles with an icon, a title and a count for listing projects.

Left out (NO_AI_SLOP.md):

- Purple gradient backdrop, green "New features" promo card, blurred wave art.
- Social feed, likes and comment counts, fake people and avatars.
- Lime "Search" call-to-action and the "Start instantly with free AI templates"
  banner copy.

## What askit uses

| Reference element | askit equivalent |
| --- | --- |
| User switcher | Account block at the bottom of the sidebar with username and Log out |
| WORKSPACE group | Knowledge base, Chats |
| PROJECTS group | User-created projects; each project owns its documents and chats |
| TAGS group | Left out for now; no tagging feature yet |
| Upload drop zone | Drop zone on the knowledge base page; accepts PDF, TXT, MD, DOCX up to 10 MB |
| Breadcrumb + Add New | Page header with project name and "Upload files" button |
| File table | Document table: name, status, added, size, row actions |
| Status pills | Not indexed, Processing, Indexed, Failed |
| Assistant panel | Chat panel on the right of the knowledge base, and a full Chats page |
| "RAG Active" status | Connection status: "Not connected" until the backend is wired |
| Disclaimer line | "Answers come from your documents. Check anything important." |

## States every screen needs

- Empty: plain sentence plus the one action that fills it.
- Loading: skeleton rows sized like the real content, no spinners in the middle
  of the page.
- Error: what failed and what to do, with a retry where it makes sense.
- Not connected: features that need the backend say so, and still let the
  person prepare their content.
