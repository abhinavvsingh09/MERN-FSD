export default function ConfirmInline({ message, onConfirm, onCancel }) {
  return (
    <div className="confirm">
      <p>{message}</p>
      <button onClick={onConfirm}>Yes, confirm</button>
      <button onClick={onCancel}>Cancel</button>
    </div>
  );
}