export function stripAccents(input: string) {
  return input.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function normalizeToken(input: string) {
  return stripAccents(input)
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}
