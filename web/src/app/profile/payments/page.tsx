// web/app/profile/payments/page.tsx
"use client";
import { api } from "@/lib/api";

export default function PaymentsProfile() {
  async function connectStripe() {
    const { data: acc } = await api.post("/payments/connect-account");
    const { data: link } = await api.post("/payments/connect-link", {
      accountId: acc.accountId,
    });
    window.location.href = link.url;
  }
  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">Плащания</h2>
      <button className="btn btn-primary" onClick={connectStripe}>
        Свържи Stripe акаунт
      </button>
    </div>
  );
}
