export function LoadingState({ label = "Carregando...", full = false }: { label?: string; full?: boolean }) {
  return (
    <div className={full ? "screen-loader" : "loader"}>
      <span className="spinner" />
      <p>{label}</p>
    </div>
  );
}
