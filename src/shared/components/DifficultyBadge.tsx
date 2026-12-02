const labels: Record<string, string> = {
  easy: "Fácil",
  medium: "Médio",
  hard: "Difícil",
};

export function DifficultyBadge({ value }: { value: string }) {
  return <span className={`difficulty difficulty--${value}`}>{labels[value] ?? value}</span>;
}
