export type NavItem = { path: string; label: string; icon: string };

/** Sidebar groups; the same icons head each module's pages. */
export const NAV: [group: string, items: NavItem[]][] = [
  ["Overview", [{ path: "/", label: "Home", icon: "fa-solid fa-house" }]],
  ["People", [
    { path: "/doctor", label: "Doctors", icon: "fa-solid fa-user-doctor" },
    { path: "/mr", label: "Medical Reps", icon: "fa-solid fa-user-tie" },
    { path: "/admins", label: "Admins", icon: "fa-solid fa-user-shield" },
  ]],
  ["Engagement", [
    { path: "/activities", label: "Activities", icon: "fa-solid fa-calendar-check" },
    { path: "/jobs", label: "Jobs", icon: "fa-solid fa-briefcase" },
    { path: "/news", label: "News", icon: "fa-solid fa-newspaper" },
  ]],
  ["Rewards", [{ path: "/coins", label: "Coin Management", icon: "fa-solid fa-coins" }]],
  ["Communication", [{ path: "/send-notification", label: "Send Notification", icon: "fa-solid fa-bell" }]],
];

const ITEMS = NAV.flatMap(([, items]) => items);

export const isActivePath = (pathname: string, path: string) =>
  path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);

/** Icon of the module a path belongs to (for page titles). */
export const navIconFor = (path: string) =>
  ITEMS.find((i) => i.path !== "/" && isActivePath(path, i.path))?.icon ?? "fa-solid fa-house";
