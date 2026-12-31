
import { useEffect, useState } from "react";
import {
  UserCircle,
  Mail,
  CalendarDays,
  ShieldCheck,
  ArrowLeft
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch (err) {
        setError(err.message || "Unable to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return <div className="profile-loading">Loading profile...</div>;
  }

  if (error || !user) {
    return <div className="profile-loading">{error || "User not found"}</div>;
  }

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <div>
          <p>ACCOUNT SETTINGS</p>
          <h1>My Profile</h1>
          <span>Manage and view your personal account information.</span>
        </div>

        <button
          className="profile-back-button"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={17} />
          Back
        </button>
      </div>

      <section className="profile-card">
        <div className="profile-cover">
          <div className="profile-avatar">
            <UserCircle size={65} />
          </div>
        </div>

        <div className="profile-user-heading">
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <span className="profile-status">
            <span />
            Account active
          </span>
        </div>

        <div className="profile-divider" />

        <div className="profile-details">
          <h3>Personal Information</h3>

          <div className="profile-info-grid">
            <div className="profile-info-item">
              <div className="profile-info-icon">
                <UserCircle size={20} />
              </div>
              <div>
                <span>Full Name</span>
                <strong>{user.name}</strong>
              </div>
            </div>

            <div className="profile-info-item">
              <div className="profile-info-icon">
                <Mail size={20} />
              </div>
              <div>
                <span>Email Address</span>
                <strong>{user.email}</strong>
              </div>
            </div>

            <div className="profile-info-item">
              <div className="profile-info-icon">
                <ShieldCheck size={20} />
              </div>
              <div>
                <span>Account Status</span>
                <strong>Active</strong>
              </div>
            </div>

            <div className="profile-info-item">
              <div className="profile-info-icon">
                <CalendarDays size={20} />
              </div>
              <div>
                <span>Account ID</span>
                <strong>{user.id}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
