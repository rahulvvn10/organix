
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  UserCircle,
  ChevronDown,
  User,
  LogOut
} from "lucide-react";
import api from "../services/api";

export default function Topbar() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch (error) {
        console.error("Unable to fetch user:", error.message);
      }
    };

    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error.message);
      alert("Unable to logout. Please try again.");
    }
  };

  return (
    <header className="topbar">
      <div>
        <p className="topbar-caption">PERSONAL WORKSPACE</p>
        <h2>My Workspace</h2>
      </div>

      <div className="topbar-actions">
        <div className="search-box">
          <Search size={17} />
          <input placeholder="Search anything..." />
          <span>⌘ K</span>
        </div>

        <div className="account-menu">
          <button
            className="profile-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Account menu"
          >
            <UserCircle size={27} />
            <ChevronDown size={15} />
          </button>

          {menuOpen && (
            <div className="account-dropdown">
              <div className="account-dropdown-user">
                <UserCircle size={35} />

                <div>
                  <strong>{user?.name || "User"}</strong>
                  <span>{user?.email || ""}</span>
                </div>
              </div>

              <div className="account-dropdown-divider" />

              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/profile");
                }}
              >
                <User size={17} />
                My Profile
              </button>

              <button
                className="logout-option"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
