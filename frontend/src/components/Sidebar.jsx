import { NavLink } from "react-router-dom";
import { CodeBracketIcon, ClockIcon, HomeIcon } from "@heroicons/react/24/outline";

const links = [
  { to: "/", label: "Dashboard", icon: HomeIcon },
  { to: "/review", label: "New Review", icon: CodeBracketIcon },
  { to: "/history", label: "History", icon: ClockIcon },
];

export default function Sidebar() {
  return (
    <aside className="w-60 min-h-screen bg-gray-950 border-r border-gray-800 flex flex-col px-4 py-6 gap-1">
      <div className="flex items-center gap-2 mb-8 px-2">
        <span className="text-violet-400 text-xl font-bold">⟨/⟩</span>
        <span className="text-white font-semibold text-lg tracking-tight">CodeLens</span>
      </div>
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
            ${isActive ? "bg-violet-500/20 text-violet-300" : "text-gray-400 hover:bg-gray-800 hover:text-white"}`
          }
        >
          <Icon className="w-4 h-4" />
          {label}
        </NavLink>
      ))}
    </aside>
  );
}