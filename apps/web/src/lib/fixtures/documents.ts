import type { DocumentInput } from "@/lib/types";

export const DOCUMENT_DATASET_VERSION = "synthetic-pt-br-v1";

export const SYNTHETIC_DOCUMENTS: DocumentInput[] = [
  { id: "c01", title: "Compra de material de escritório", text: "NF-e 4521, nota fiscal eletrônica. Valor total R$ 380,00. Material de escritório." },
  { id: "c02", title: "Renovação de prestação de serviço", text: "Contrato de manutenção. Cláusula de multa em caso de rescisão. Vencimento em março." },
  { id: "c03", title: "Transferência a fornecedor", text: "Transação Pix efetuada. Comprovante de pagamento de R$ 712,00 ao fornecedor fictício." },
  { id: "c04", title: "Digitalização de baixa resolução", text: "R[ilegível]b[ilegível] 12/2025. Fragmentos sem identificação suficiente." },
  { id: "c05", title: "Aditivo confidencial", text: "Aditivo contratual confidencial. Altera a cláusula de exclusividade. Vigência por seis meses." },
  { id: "c06", title: "Manutenção no almoxarifado", text: "Ordem de serviço. Manutenção de equipamentos. A equipe técnica deve verificar o compressor." },
  { id: "c07", title: "Cobrança bilíngue", text: "Invoice total: USD 42. Purchase order for hardware supplies. Data de emissão em janeiro." },
  { id: "c08", title: "Instrumento de representação", text: "Procuração digital. Outorga poderes de representação ao procurador em assuntos societários." },
  { id: "c09", title: "Entregas do almoxarifado", text: "Checklist de entrega. Confirmar lote, itens em estoque e quantidade entregue." },
  { id: "c10", title: "Cobrança com anexo ilegível", text: "Boleto bancário com código identificador. Comprovante anexo apresenta regiões ilegíveis." },
  { id: "c11", title: "Sigilo de fornecedor", text: "NDA entre as organizações fictícias. Acordo de confidencialidade para documentos internos." },
  { id: "c12", title: "Visita técnica", text: "Relatório de visita técnica. Verificar sensor, registrar inspeção e agendar próxima visita." },
];
