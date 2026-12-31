
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Bot,
  FileText,
  CheckSquare,
  Bell,
  Settings,
  Leaf,
  MessageSquareText
} from "lucide-react";

const links = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "AI Assistant", path: "/assistant", icon: Bot },
  { name: "Documents", path: "/documents", icon: FileText },
  { name: "Tasks", path: "/tasks", icon: CheckSquare },
  { name: "Reminders", path: "/reminders", icon: Bell },
  { name: "Document Chat", path: "/document-chat", icon: MessageSquareText }
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon"><Leaf size={23} /></div>
        <span>organix</span>
      </div>

      <p className="nav-label">WORKSPACE</p>

      <nav className="nav-links">
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={19} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/settings" className="nav-link">
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>
        <div className="sidebar-note">
          <Leaf size={18} />
          <p>Your life, organized intelligently.</p>
        </div>
      </div>
    </aside>
  );
}
