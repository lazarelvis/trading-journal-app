import { BarChart3, BookOpen, ClipboardList, LogOut, PlusCircle } from "lucide-react";
import type { ReactNode } from "react";

const navItems = [
  { href: "#/", label: "Dashboard", icon: BarChart3 },
  { href: "#/add", label: "Add Trade", icon: PlusCircle },
  { href: "#/journal", label: "Trade Journal", icon: ClipboardList },
  { href: "#/rules", label: "Rule Library", icon: BookOpen },
];

interface LayoutProps {
  children: ReactNode;
  currentHash: string;
  onLogout: () => void;
}

export function Layout({ children, currentHash, onLogout }: LayoutProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#/" aria-label="Trade journal dashboard">
          <span className="brand-mark">TJ</span>
          <span>
            <strong>Trade Journal</strong>
            <small>Strategy Validator</small>
          </span>
        </a>

        <nav className="nav-list" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "#/"
                ? currentHash === "#/" || currentHash === ""
                : currentHash.startsWith(item.href);

            return (
              <a className={active ? "nav-item active" : "nav-item"} href={item.href} key={item.href}>
                <Icon aria-hidden="true" size={18} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <button className="logout-button" type="button" onClick={onLogout}>
          <LogOut aria-hidden="true" size={18} />
          Logout
        </button>
      </aside>

      <main className="main-content">{children}</main>
    </div>
  );
}
