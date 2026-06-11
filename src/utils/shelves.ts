export function shelfTitle(name: string) {
  const normalized = name.trim().toLowerCase();
  const names: Record<string, string> = {
    favorites: "Favoritos",
    "want to read": "Quero Ler",
    reading: "Lendo",
    finished: "Finalizados"
  };
  return names[normalized] ?? name;
}

export function shelfDescription(name: string, description?: string | null) {
  const normalized = name.trim().toLowerCase();
  const descriptions: Record<string, string> = {
    favorites: "Meus livros favoritos de todos os tempos.",
    "want to read": "Livros que estão na minha lista de leitura.",
    reading: "Livros que estou lendo no momento.",
    finished: "Livros que já concluí."
  };
  return descriptions[normalized] ?? description ?? "Sem descrição.";
}
