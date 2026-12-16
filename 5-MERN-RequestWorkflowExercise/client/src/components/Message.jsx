export default function Message({ message, type = "error" }) {
  if (!message) return null;

  return (
    <p className={type === "error" ? "error" : "success"}>
      {message}
    </p>
  );
}