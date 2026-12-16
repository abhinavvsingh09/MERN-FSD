import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return <main className="container">
    <h1>404 - Page Not Found</h1>
    <Link to="/dashboard">Go to Dashboard</Link>
  </main>;
}