# UI and components

Goal: the app should feel like a real SaaS product (think Linear, HubSpot, Attio): fast, clean, consistent, keyboard-friendly.

## Pages

**Public**

| Route                                        | Page                                       |
| -------------------------------------------- | ------------------------------------------ |
| `/login`                                     | Login                                      |
| `/register`                                  | Sign up (organization name + your details) |
| `/forgot-password`, `/reset-password/:token` | Password reset                             |
| `/verify-email/:token`                       | Email verification                         |
| `/invite/:token`                             | Accept invitation                          |

**App** (inside `AppShell`, login required)

| Route                        | Page                                                                        |
| ---------------------------- | --------------------------------------------------------------------------- |
| `/dashboard`                 | Stats, charts, my tasks today                                               |
| `/contacts`, `/contacts/:id` | List (DataTable) · detail (info, timeline, deals, tasks, files, AI summary) |
| `/leads`, `/leads/:id`       | List with score · detail with convert button                                |
| `/deals`                     | Kanban board (pipeline switcher)                                            |
| `/deals/:id`                 | Deal detail (stage, value, contact, timeline, files)                        |
| `/tasks`                     | My tasks: today, upcoming, overdue                                          |
| `/settings/profile`          | Name, avatar, password                                                      |
| `/settings/organization`     | Name, logo, currency, time zone (owner)                                     |
| `/settings/team`             | Members, roles, invitations (admin+)                                        |
| `/settings/pipelines`        | Stage editor (admin+)                                                       |
| `/settings/api-keys`         | API keys (admin+)                                                           |
| `/settings/audit-log`        | Audit log (admin+)                                                          |
| `/settings/security`         | Two-factor login, backup codes, active sessions                             |
| `/settings/custom-fields`    | Custom fields for contacts, leads and deals (admin+)                        |
| `/settings/webhooks`         | Webhook endpoints and delivery log (admin+)                                 |
| `/settings/automations`      | Automation rules, rule builder, run history (admin+)                        |

## Layout: `AppShell`

- **Sidebar:** logo, nav (Dashboard, Contacts, Leads, Deals, Tasks), settings at the bottom; collapsible to icons; becomes a drawer on mobile.
- **Topbar:** page title / breadcrumbs, search button (opens command palette, shows `Ctrl K`), AI assistant button, notifications bell with unread count, theme toggle, user menu.
- **Content:** max width, consistent padding, page header with title, description and primary action.

## Shared components (`client/src/components/`)

| Component                                 | What it does                                                                                                                                            |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DataTable`                               | TanStack Table; server-side pagination, sorting, filters; column visibility; row selection + bulk action bar; state in URL; skeleton rows while loading |
| `FilterBar`                               | search input (debounced), filter dropdowns, active filter chips, clear all                                                                              |
| `KanbanBoard`                             | dnd-kit columns + cards; optimistic moves with rollback; column totals; keyboard drag                                                                   |
| `RecordSheet`                             | side sheet with a form for create/edit (React Hook Form + zod)                                                                                          |
| `ActivityTimeline`                        | grouped by day, icons per type, composer to add note/call/meeting                                                                                       |
| `CommandPalette`                          | cmdk; navigate, search records, quick actions                                                                                                           |
| `StatCard`                                | value, label, change vs previous period, sparkline                                                                                                      |
| `Charts`                                  | Recharts wrappers (area, bar, funnel, donut) using theme colors                                                                                         |
| `DateRangePicker`                         | presets (7d, 30d, this quarter) + custom                                                                                                                |
| `TagInput`                                | add/remove tags with suggestions                                                                                                                        |
| `UserSelect`, `UserAvatar`, `AvatarGroup` | pick teammates, show who owns what                                                                                                                      |
| `EmptyState`                              | icon, message, primary action                                                                                                                           |
| `ErrorState`                              | message + retry button                                                                                                                                  |
| `ConfirmDialog`                           | destructive actions (type the name to confirm for big deletes)                                                                                          |
| `FileDropzone`                            | drag-and-drop upload with progress                                                                                                                      |
| `ImportWizard`                            | stepper: upload → map columns → preview → import → report                                                                                               |
| `NotificationCenter`                      | bell dropdown, unread dot, mark all read                                                                                                                |
| `AIAssistantPanel`                        | side panel chat, streaming text, markdown, record links                                                                                                 |
| `AISummaryCard`                           | summary + next action + regenerate + "generated at"                                                                                                     |
| `CustomFieldInput`                        | renders the right input for a custom field type (text, number, date, select, checkbox, URL)                                                             |
| `RuleBuilder`                             | automation editor: trigger → conditions → actions, with plain-English preview ("When a lead becomes qualified...")                                      |
| `CodeInput`                               | 6-digit one-time code input for two-factor login (paste-friendly)                                                                                       |
| `MoneyText`, `DateText`                   | format with the organization's currency and time zone                                                                                                   |

Base primitives come from **shadcn/ui** (`components/ui/`). Don't edit generated primitives heavily; wrap them instead.

## UX rules (every screen)

- **Three states for every data view:** loading (skeleton, not a spinner for whole pages), empty (EmptyState with an action), error (ErrorState with retry).
- **Feedback:** every mutation shows a toast (success or error). Destructive actions need confirmation.
- **Optimistic updates** for drag and drop, toggles (task done) and inline edits.
- **URL is the source of truth** for filters, sorting, pagination and open tabs, so links can be shared.
- **Forms:** inline validation messages, disabled submit while saving, keep values on error.
- **Keyboard:** `Ctrl+K` command palette, `Esc` closes sheets/dialogs, `Enter` submits forms.
- **Responsive:** works from 375px wide. Tables scroll horizontally on mobile; the board scrolls sideways.
- **Accessibility:** every input has a label; icon-only buttons have `aria-label`; visible focus rings; color is never the only signal.
- **Dark mode** everywhere. Use theme tokens (`bg-background`, `text-muted-foreground`, `border`), never hard-coded colors.

## Visual style

- Font: Inter (or Geist). Base 14px for app UI.
- One brand color (set in CSS variables); neutral grays for everything else.
- Status colors: lead/deal status badges use a fixed, documented color map.
- Rounded corners `rounded-lg`, subtle borders, light shadows only on floating elements (menus, sheets).
- Icons: lucide-react.
- Numbers: tabular figures in tables and stat cards.
