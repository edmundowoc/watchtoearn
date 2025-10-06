// Minimalna integracja PayPal Payouts (opcjonalnie — sandbox)
// W praktyce należy dodać weryfikację Webhooków itd.
import axios from "axios";
import { env } from "./env";

const API_BASE = env.PAYPAL_MODE === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

async function getAccessToken() {
  const auth = Buffer.from(env.PAYPAL_CLIENT_ID + ":" + env.PAYPAL_CLIENT_SECRET).toString("base64");
  const res = await axios.post(API_BASE + "/v1/oauth2/token", "grant_type=client_credentials", {
    headers: {
      "Authorization": "Basic " + auth,
      "Content-Type": "application/x-www-form-urlencoded"
    }
  });
  return res.data.access_token as string;
}

export async function createPayout(receiverEmail: string, amountUSD: number, note?: string) {
  if (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_CLIENT_SECRET) {
    return { simulated: true, batchId: "SIM-" + Date.now() };
  }
  const token = await getAccessToken();
  const body = {
    sender_batch_header: {
      sender_batch_id: "WTE-" + Date.now(),
      email_subject: "Twoja wypłata WatchToEarn"
    },
    items: [
      {
        recipient_type: "EMAIL",
        amount: { value: amountUSD.toFixed(2), currency: "USD" },
        receiver: receiverEmail,
        note: note || "Wypłata WatchToEarn"
      }
    ]
  };
  const res = await axios.post(API_BASE + "/v1/payments/payouts", body, {
    headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json" }
  });
  return res.data;
}
