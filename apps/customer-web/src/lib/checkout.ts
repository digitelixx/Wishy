import { API_BASE, getCustomerToken } from './auth';

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function runWithPaymentGate(
  templateId: number | string | null | undefined,
  onPaid: () => void | Promise<void>
): Promise<void> {
  const tplId = Number(templateId);
  const token = getCustomerToken();
  if (!Number.isFinite(tplId) || tplId <= 0 || !token) {
    await onPaid();
    return;
  }

  const checkRes = await fetch(`${API_BASE}/api/checkout/check?templateId=${tplId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const checkJson = (await checkRes.json()) as {
    success?: boolean;
    data?: { paid?: boolean; isPremium?: boolean };
  };

  if (checkJson.data?.paid !== false) {
    await onPaid();
    return;
  }

  const loaded = await loadRazorpayScript();
  if (!loaded) {
    alert('Could not load payment gateway. Please try again.');
    return;
  }

  const orderRes = await fetch(`${API_BASE}/api/checkout/create-order`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ templateId: tplId }),
  });
  const orderJson = (await orderRes.json()) as {
    success?: boolean;
    data?: {
      razorpayOrderId: string;
      amount: number;
      currency: string;
      keyId: string;
      templateTitle: string;
      customer: { name: string; email: string };
    };
    error?: { message?: string };
  };

  if (!orderRes.ok || !orderJson.success || !orderJson.data) {
    alert(orderJson.error?.message || 'Unable to start payment.');
    return;
  }

  const d = orderJson.data;
  const RazorpayCtor = (
    window as unknown as {
      Razorpay: new (opts: Record<string, unknown>) => { open: () => void };
    }
  ).Razorpay;

  const rzp = new RazorpayCtor({
    key: d.keyId,
    amount: d.amount,
    currency: d.currency,
    name: 'Wishy Greetings',
    description: d.templateTitle || 'Premium Template',
    order_id: d.razorpayOrderId,
    prefill: d.customer,
    handler: async (resp: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    }) => {
      const verifyRes = await fetch(`${API_BASE}/api/checkout/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          templateId: tplId,
          amount: d.amount,
          currency: d.currency,
          ...resp,
        }),
      });
      if (verifyRes.ok) {
        await onPaid();
      } else {
        alert('Payment verification failed. Please contact support.');
      }
    },
  });
  rzp.open();
}
