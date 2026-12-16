import { Link } from "react-router-dom";

export default function NotAllowedPage() {
  return <main className="container">
    <h1>Not Allowed</h1>
    <p>You do not have permission to access this page.</p>
    <Link to="/dashboard">Back to Dashboard</Link>
  </main>;
}