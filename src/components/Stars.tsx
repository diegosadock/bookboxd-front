import { Star } from "lucide-react";

export function Stars({ value = 0, onChange }: { value?: number | null; onChange?: (value: number) => void }) {
  function pickRating(event: React.MouseEvent<HTMLButtonElement>, star: number) {
    if (!onChange) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const isHalf = event.clientX - rect.left <= rect.width / 2;
    onChange(star - (isHalf ? 0.5 : 0));
  }

  return (
    <div className="stars" aria-label={`${value ?? 0} estrelas`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} type="button" className="star" onClick={(event) => pickRating(event, star)} disabled={!onChange} title={onChange ? `${star - 0.5} ou ${star} estrelas` : undefined}>
          <Star size={18} fill="none" />
          <span style={{ width: `${Math.max(0, Math.min(1, (value ?? 0) - (star - 1))) * 100}%` }}>
            <Star size={18} fill="currentColor" />
          </span>
        </button>
      ))}
    </div>
  );
}
