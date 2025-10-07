// web/components/EscrowDeposit.tsx
"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PK!);

function Checkout({ clientSecret }: { clientSecret: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  async function pay() {
    if (!stripe || !elements) return;
    setLoading(true);
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.href },
    });
    if (error) alert(error.message);
    setLoading(false);
  }

  return (
    <div>
      <PaymentElement />
      <button
        className="btn btn-primary mt-3"
        onClick={pay}
        disabled={!stripe || loading}
      >
        Плати
      </button>
    </div>
  );
}

export default function EscrowDeposit({
  jobId,
  amount,
  employerId,
}: {
  jobId: string;
  amount: number;
  employerId: string;
}) {
  const [clientSecret, setClientSecret] = useState<string>();

  useEffect(() => {
    (async () => {
      const { data } = await api.post(`/payments/escrow/${jobId}/deposit`, {
        amount,
        employerId,
      });
      setClientSecret(data.clientSecret);
    })();
  }, [jobId, amount, employerId]);

  if (!clientSecret) return null;
  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <Checkout clientSecret={clientSecret} />
    </Elements>
  );
}
