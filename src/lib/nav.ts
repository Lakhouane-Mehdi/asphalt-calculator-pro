import {
    Calculator, Truck, Thermometer, Leaf, ScanLine, Grid3x3, FolderOpen, Settings,
    type LucideIcon,
} from "lucide-react";

export interface NavItem {
    href: string;
    /** Translation key for the label. */
    labelKey: string;
    icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
    { href: '/', labelKey: 'nav.calculator', icon: Calculator },
    { href: '/logistics', labelKey: 'nav.logistics', icon: Truck },
    { href: '/cooling', labelKey: 'nav.cooling', icon: Thermometer },
    { href: '/sustainability', labelKey: 'nav.sustainability', icon: Leaf },
    { href: '/vision', labelKey: 'nav.vision', icon: ScanLine },
    { href: '/ar', labelKey: 'nav.ar', icon: Grid3x3 },
    { href: '/projects', labelKey: 'nav.projects', icon: FolderOpen },
    { href: '/settings', labelKey: 'nav.settings', icon: Settings },
];

export const NAV_GROUPS = [
    { labelKey: 'nav.groupPlanning', items: [NAV_ITEMS[0], NAV_ITEMS[6]] },
    { labelKey: 'nav.groupSite', items: [NAV_ITEMS[1], NAV_ITEMS[2]] },
    { labelKey: 'nav.groupTools', items: [NAV_ITEMS[3], NAV_ITEMS[4], NAV_ITEMS[5]] },
    { labelKey: 'nav.groupSystem', items: [NAV_ITEMS[7]] },
] as const;

/** The four destinations that fit in the bottom bar; the rest live in the drawer. */
export const MOBILE_NAV_ITEMS: NavItem[] = [
    NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[2], NAV_ITEMS[6],
];

export function isActivePath(pathname: string, href: string): boolean {
    return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}
