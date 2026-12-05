// Configuração pública da Carteira de Benefícios (mesmo login dos Painéis).
// Nada aqui é segredo: o Client ID OAuth só funciona a partir de https://brazuka17.github.io
// e só para usuários de teste autorizados; os IDs das planilhas são endereços, que sem a sua
// permissão de leitura no Google devolvem "acesso negado".
window.PAINEIS_CONFIG = {
  googleClientId: "544261703788-75ck3rlodm9jfcl1mivmmagkdehbissi.apps.googleusercontent.com",
  scopes: "https://www.googleapis.com/auth/spreadsheets.readonly",
  sheets: {
    passagens:    "1XQGmNMrm0NPdVwfaPTR5IAHDFw4dKZsGm_zEZ9pBD0U",   // Base Histórica de Passagens (abas Carteira_*, clubes, milheiro)
    planejamento: "1choYIen8w2CNU1GE9UGV4RksM2aO6-8CtOV80VJyjto",   // Planejamento de Viagem (usado pela caixa de entrada)
    financeiro:   "1YHY0dj5B_Y1sMg7OsPmDs3u7_Tkiq0FA0eahjYrVs2w"    // Painel Financeiro (lojas mais usadas nas faturas)
  },
  // Quem usa o app. Cada item da carteira tem um titular; "Casal" vale para os dois.
  pessoas: ["Rafa", "Tati"],
  // Telegram: perguntas e prints de ofertas vão para o bot da sessão do Claude.
  telegram: "https://t.me/claude_code_rafa_3011_bot",
  // Ecossistema: os outros apps no mesmo endereço (dividem login e avisos).
  outros: [
    { id: "viagens", nome: "Viagens & Milhas", url: "/paineis/viagens/" },
    { id: "financeiro", nome: "Painel Financeiro", url: "/paineis/financeiro/" },
    { id: "mercado", nome: "Radar de Mercado", url: "/paineis/mercado/" }
  ]
};
