import QRCode from "qrcode";

export type IpsPaymentDetails = {
  recipient: string;
  accountNumber: string;
  amountRsd: number;
  purpose: string;
  referenceNumber: string;
};

function formatIpsAmount(amountRsd: number) {
  return `RSD${amountRsd.toFixed(2).replace(".", ",")}`;
}

function normalizeIpsAccountNumber(accountNumber: string) {
  return accountNumber.replace(/\D/g, "");
}

export function buildIpsQrPayloadFromDetails(details: IpsPaymentDetails) {
  return [
    "K:PR",
    "V:01",
    "C:1",
    `R:${normalizeIpsAccountNumber(details.accountNumber)}`,
    `N:${details.recipient}`,
    `I:${formatIpsAmount(details.amountRsd)}`,
    "SF:289",
    `S:${details.purpose}`,
    `RO:00${details.referenceNumber}`,
  ].join("|");
}

export async function createIpsQrCodePngFromDetails(
  details: IpsPaymentDetails,
  attachmentId: string,
) {
  const payload = buildIpsQrPayloadFromDetails(details);
  const content = await QRCode.toBuffer(payload, {
    type: "png",
    width: 320,
    margin: 1,
    color: {
      dark: "#1a2f4d",
      light: "#ffffffff",
    },
  });

  return {
    filename: `ips-qr-${attachmentId}.png`,
    content,
    cid: `ips-qr-${attachmentId}@olovkomisrcem`,
    contentType: "image/png",
    payload,
  };
}
