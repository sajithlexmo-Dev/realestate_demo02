export default function NoResults({ onClear }: { onClear: () => void }) {
  return (
    <div className="empty">
      <p>No homes match that search. Try a higher price or fewer bedrooms.</p>
      <button className="btn" onClick={onClear}>Show all homes</button>
    </div>
  );
}
