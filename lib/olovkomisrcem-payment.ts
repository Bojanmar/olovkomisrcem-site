export type OlovkomPaymentConfig = {
  recipient: string;
  accountNumber: string;
  address: string;
  paymentPurpose: string;
  expiresInDays: number;
};

export const olovkomPaymentConfig: OlovkomPaymentConfig = {
  recipient: process.env.OLOVKOM_PAYMENT_RECIPIENT || "Olovkom i srcem",
  accountNumber:
    process.env.OLOVKOM_PAYMENT_ACCOUNT_NUMBER || "115003816969562539",
  address:
    process.env.OLOVKOM_PAYMENT_ADDRESS || "Kraljevića Marka 32, Novi Sad",
  paymentPurpose:
    process.env.OLOVKOM_PAYMENT_PURPOSE || "kupovina edukativnih materijala",
  expiresInDays: 7,
};
