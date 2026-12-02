/*
 * Dados de contato e integrações do protótipo.
 * Tudo aqui precisa ser confirmado pela Capital Compliance antes do lançamento.
 *
 * - Os dois números de WhatsApp e o e-mail são os publicados hoje em
 *   capitalcompliance.com.br (registrados no PDF de identidade, p. 2).
 *   Não são números criados para o protótipo.
 * - formEndpoint fica null até existir um destino real para o formulário
 *   (e-mail transacional, CRM ou função própria). Com null, o formulário
 *   valida os campos mas NÃO envia nada e avisa isso na tela.
 */
window.CC_CONFIG = {
  whatsapp: {
    // Linha que recebe o primeiro contato do site (definido pelo escritório em 30/11/2026).
    principal: "contabilidade",
    linhas: {
      contabilidade: { rotulo: "Contabilidade", exibicao: "(27) 99692-2398", numero: "5527996922398" },
      juridico: { rotulo: "Jurídico", exibicao: "(27) 99789-6984", numero: "5527997896984" }
    },
    confirmado: false
  },
  email: "diretoria@capitalcompliance.com.br",
  endereco: {
    linha1: "Rodovia do Sol, 2070, Ed. Royal Blue Corporate, sala 305",
    linha2: "Praia de Itaparica, Vila Velha/ES",
    mapa: "https://www.google.com/maps/search/?api=1&query=Rodovia+do+Sol+2070+Royal+Blue+Corporate+Vila+Velha+ES"
  },
  // URL que recebe POST JSON do formulário de proposta. null = não conectado.
  formEndpoint: null,
  // Cloudflare Web Analytics: cole aqui o token do site (Cloudflare > Web Analytics > Manage site).
  // null = medição desligada.
  analytics: { cloudflareToken: "599354405fb5451586ac2f9b6972a021" }
};
