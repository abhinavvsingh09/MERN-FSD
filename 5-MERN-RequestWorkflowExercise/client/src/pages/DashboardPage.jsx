import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import Message from "../components/Message";

export default function DashboardPage() {
  const { user, logout, refreshUser } = useAuth();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    setBusy(true);
    try {
      await logout();
      navigate("/login");
    } catch {
      setMessage("Logout failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="container">
      <h1>{user?.role === "ADMIN" ? "Admin Dashboard" : "User Dashboard"}</h1>
      <Message message={message} />
      <p><b>Name:</b> {user?.name}</p>
      <p><b>Email:</b> {user?.email}</p>
      <p><b>Age:</b> {user?.age}</p>
      <p><b>Role:</b> {user?.role}</p>
      <div className="actions">
        <Link to="/requests">View Requests</Link>
        {user?.role === "USER" && <Link to="/requests/new">New Request</Link>}
        <button onClick={refreshUser}>Reload Profile</button>
        <button onClick={handleLogout} disabled={busy}>Logout</button>
      </div>
    </main>
  );
}