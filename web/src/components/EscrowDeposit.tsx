"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

type Props = {
  jobId: string;
  amount: number; // BGN (примерно 50)
  employerId: string;
};

export default function EscrowDeposit({ jobId, amount, employerId }: Props) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 1) Създаваме PaymentIntent и вземаме clientSecret
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.post(`/payments/escrow/${jobId}/deposit`, {
          amount,
          employerId,
        });
        if (mounted) setClientSecret(data.clientSecret);
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [jobId, amount, employerId]);

  if (loading && !clientSecret) return <div>Зареждане…</div>;
  if (!clientSecret) return <div>Грешка: няма clientSecret</div>;

  return (
    <Elements
      key={clientSecret} // <-- важно
      stripe={stripePromise}
      options={{ clientSecret, appearance: { theme: "stripe" }, locale: "bg" }}
    >
      <CheckoutForm />
    </Elements>
  );
}

// вътрешна форма: има монтиран <PaymentElement/> и потвърждава плащането
function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const pay = async () => {
    setMsg(null);
    if (!stripe || !elements) return; // още се инициализират

    setSubmitting(true);
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        // важно при redirect-базирани методи
        return_url: `${window.location.origin}/profile?payment=ok`,
      },
      // ако искаш да забраниш redirect-и и да си само с карти, махни confirmParams и на backend:
      // automatic_payment_methods: { enabled: true, allow_redirects: 'never' }
    });
    setSubmitting(false);

    if (error) setMsg(error.message || "Плащането не можа да бъде потвърдено.");
    else setMsg("Успех! Ако имаш redirect, ще се върнеш към профила.");
  };

  return (
    <div className="space-y-3">
      <PaymentElement /> {/* <-- това задължително трябва да е монтирано */}
      <button
        className="btn btn-primary"
        onClick={pay}
        disabled={!stripe || !elements || submitting}
      >
        {submitting ? "Потвърждаване…" : "Плати"}
      </button>
      {msg && <div className="text-sm opacity-70">{msg}</div>}
    </div>
  );
}
