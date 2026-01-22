import React, { useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../App";
import { Button } from "@/components/ui/button";
import { ShieldAlert, Home, Activity, Bell, Users, LogOut, LayoutDashboard } from "lucide-react";

const Layout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-white flex flex-col" data-testid="sidebar">
        <div className="p-6 border-b border-slate-800">
          <Link to="/dashboard" className="flex items-center gap-2">
            <ShieldAlert className="text-red-500" size={32} />
            <div>
              <h1 className="text-xl font-black">EmergentGuard</h1>
              <p className="text-xs text-slate-400">AI Detection System</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4">
          <Link
            to="/dashboard"
            className={`sidebar-nav-item flex items-center gap-3 px-4 py-3 rounded-sm mb-2 ${isActive('/dashboard') ? 'active' : ''}`}
            data-testid="nav-dashboard"
          >
            <Home size={20} />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/detect"
            className={`sidebar-nav-item flex items-center gap-3 px-4 py-3 rounded-sm mb-2 ${isActive('/detect') ? 'active' : ''}`}
            data-testid="nav-detect"
          >
            <Activity size={20} />
            <span>Detect Accident</span>
          </Link>

          <Link
            to="/alerts"
            className={`sidebar-nav-item flex items-center gap-3 px-4 py-3 rounded-sm mb-2 ${isActive('/alerts') ? 'active' : ''}`}
            data-testid="nav-alerts"
          >
            <Bell size={20} />
            <span>Alerts</span>
          </Link>

          <Link
            to="/contacts"
            className={`sidebar-nav-item flex items-center gap-3 px-4 py-3 rounded-sm mb-2 ${isActive('/contacts') ? 'active' : ''}`}
            data-testid="nav-contacts"
          >
            <Users size={20} />
            <span>Emergency Contacts</span>
          </Link>

          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className={`sidebar-nav-item flex items-center gap-3 px-4 py-3 rounded-sm mb-2 ${isActive('/admin') ? 'active' : ''}`}
              data-testid="nav-admin"
            >
              <LayoutDashboard size={20} />
              <span>Admin Panel</span>
            </Link>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="mb-4 px-4">
            <p className="text-sm font-semibold">{user?.name}</p>
            <p className="text-xs text-slate-400 mono">{user?.email}</p>
            <span className="inline-block mt-2 text-xs bg-slate-800 px-2 py-1 rounded-sm uppercase tracking-wider">
              {user?.role}
            </span>
          </div>
          <Button
            onClick={handleLogout}
            variant="ghost"
            className="w-full justify-start text-white hover:bg-slate-800"
            data-testid="btn-logout"
          >
            <LogOut size={20} className="mr-3" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-slate-50">
        {children}
      </div>
    </div>
  );
};

export default Layout;