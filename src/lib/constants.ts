export const CHART_COLORS = [
  "#f97316",
  "#6366f1",
  "#ec4899",
  "#22c55e",
  "#3b82f6",
  "#f59e0b",
] as const

export const SEMANTIC_COLORS = {
  income: "#22c55e",
  expense: "#ef4444",
  balance: "#6366f1",
} as const

// Map of lucide-react icon names (as used by seeded categories/goals) to the
// components themselves, so DB-stored icon names can be rendered dynamically.
export const CATEGORY_ICONS = {
  Briefcase: "Briefcase",
  Laptop: "Laptop",
  TrendingUp: "TrendingUp",
  UtensilsCrossed: "UtensilsCrossed",
  Car: "Car",
  HeartPulse: "HeartPulse",
  ShoppingBag: "ShoppingBag",
  Gamepad2: "Gamepad2",
  Receipt: "Receipt",
  BookOpen: "BookOpen",
  PiggyBank: "PiggyBank",
  Plane: "Plane",
  Home: "Home",
  GraduationCap: "GraduationCap",
  Smartphone: "Smartphone",
} as const

export type CategoryIconName = keyof typeof CATEGORY_ICONS

export const MONTH_NAMES_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
]

export const SIDEBAR_NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "Transactions", href: "/transactions", icon: "ArrowLeftRight" },
  { label: "Analytics", href: "/analytics", icon: "BarChart3" },
  { label: "Savings Goals", href: "/savings-goals", icon: "PiggyBank" },
  { label: "Settings", href: "/settings", icon: "Settings" },
] as const
