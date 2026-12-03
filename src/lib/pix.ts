// Gera o payload do Pix "Copia e Cola" (padrão BR Code do Banco Central),
// usando a chave Pix do estabelecimento — sem precisar de nenhum serviço de
// pagamento. Confirmação de pagamento continua manual, como hoje.

const PIX_KEY = "+5585994495915";
const MERCHANT_NAME = "PEDRO LUCAS EVANGELISTA";
const MERCHANT_CITY = "FORTALEZA";

function tlv(id: string, value: string) {
  const length = value.length.toString().padStart(2, "0");
  return `${id}${length}${value}`;
}

function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

// txid só pode ter letras/números, até 25 caracteres (regra do Pix).
function sanitizeTxid(txid: string) {
  const clean = txid.replace(/[^a-zA-Z0-9]/g, "").slice(0, 25);
  return clean || "***";
}

export function buildPixPayload({
  amountCents,
  txid = "***",
}: {
  amountCents: number;
  txid?: string;
}): string {
  const merchantAccountInfo = tlv("00", "br.gov.bcb.pix") + tlv("01", PIX_KEY);
  const additionalData = tlv("05", sanitizeTxid(txid));

  const amount = (amountCents / 100).toFixed(2);

  const payload =
    tlv("00", "01") + // Payload Format Indicator
    tlv("01", "11") + // Point of Initiation Method (estático)
    tlv("26", merchantAccountInfo) +
    tlv("52", "0000") + // Merchant Category Code
    tlv("53", "986") + // Moeda: Real (BRL)
    tlv("54", amount) + // Valor da transação
    tlv("58", "BR") +
    tlv("59", MERCHANT_NAME) +
    tlv("60", MERCHANT_CITY) +
    tlv("62", additionalData);

  const withCrcId = `${payload}6304`;
  return `${withCrcId}${crc16(withCrcId)}`;
}
