"use client";

import { useEffect, useState } from "react";
import { CreditCard, ShieldCheck, LogOut, User, Sparkles, CheckCircle2, AlertCircle, Check } from "lucide-react";
import type { User as FirebaseUser } from "firebase/auth";
import { isFirebaseConfigured } from "@/lib/firebase/client";
import {
  listenAuth,
  loadEntitlements,
  saveEntitlements,
  signInWithGoogle,
  signOutUser,
} from "@/lib/firebase/auth";
import { usePremium } from "@/components/ui/Premium";
import { HUBS } from "@/lib/analytics/registry";
import { PLANS, type PlanId } from "@/lib/payments/pricing";

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise(resolve => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPanel({ defaultProduct = "Tyre Decoder" }: { defaultProduct?: string }) {
  const { premium, owned, unlockAll, unlockProduct } = usePremium();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [planId, setPlanId] = useState<PlanId>("bundle_6");
  const [selectedProducts, setSelectedProducts] = useState<string[]>([defaultProduct]);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const requiredCount = PLANS[planId].productLimit;

  const switchPlan = (next: PlanId) => {
    setPlanId(next);
    const limit = PLANS[next].productLimit;
    setSelectedProducts(prev => prev.slice(0, limit));
  };

  const toggleProduct = (name: string) => {
    setSelectedProducts(prev => {
      if (prev.includes(name)) return prev.filter(p => p !== name);
      if (requiredCount === 1) return [name];
      if (prev.length >= requiredCount) return prev;
      return [...prev, name];
    });
  };

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    return listenAuth(async u => {
      setUser(u);
      if (u) {
        const ent = await loadEntitlements(u.uid);
        if (ent.premium) unlockAll();
        ent.owned.forEach(p => unlockProduct(p));
      }
    });
  }, [unlockAll, unlockProduct]);

  const handleGoogleSignIn = async () => {
    setBusy("auth");
    setNotice(null);
    try {
      await signInWithGoogle();
      setNotice({ kind: "ok", text: "Signed in with Google — entitlements synced with Firestore." });
    } catch (e) {
      setNotice({ kind: "err", text: e instanceof Error ? e.message : "Sign-in failed." });
    } finally {
      setBusy(null);
    }
  };

  const handleStripeCheckout = async () => {
    setBusy("stripe");
    setNotice(null);
    try {
      if (!user) {
        setNotice({ kind: "err", text: "Please sign in with Google first so your purchase binds securely to your account." });
        return;
      }
      if (selectedProducts.length !== requiredCount) {
        setNotice({
          kind: "err",
          text: `Please select exactly ${requiredCount} product${requiredCount > 1 ? "s" : ""} before continuing (${selectedProducts.length}/${requiredCount} picked).`,
        });
        return;
      }
      const idToken = await user.getIdToken();
      const res = await fetch("/api/payments/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          planId,
          selectedProducts,
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setNotice({ kind: "err", text: data.error ?? "Stripe checkout unavailable." });
        return;
      }
      window.location.href = data.url;
    } catch {
      setNotice({ kind: "err", text: "Network error launching Stripe checkout." });
    } finally {
      setBusy(null);
    }
  };

  const handleRazorpayCheckout = async () => {
    setBusy("razorpay");
    setNotice(null);
    try {
      if (!user) {
        setNotice({ kind: "err", text: "Please sign in with Google first so your purchase binds securely to your account." });
        return;
      }
      const ok = await loadRazorpayScript();
      if (!ok) {
        setNotice({ kind: "err", text: "Could not load Razorpay checkout SDK." });
        return;
      }
      if (selectedProducts.length !== requiredCount) {
        setNotice({
          kind: "err",
          text: `Please select exactly ${requiredCount} product${requiredCount > 1 ? "s" : ""} before continuing (${selectedProducts.length}/${requiredCount} picked).`,
        });
        return;
      }
      const idToken = await user.getIdToken();
      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          planId,
          selectedProducts,
        }),
      });
      const order = (await orderRes.json()) as {
        orderId?: string;
        amount?: number;
        currency?: string;
        keyId?: string;
        name?: string;
        description?: string;
        error?: string;
      };
      if (!orderRes.ok || !order.orderId || !window.Razorpay) {
        setNotice({ kind: "err", text: order.error ?? "Razorpay order failed." });
        return;
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "SPEEDRISER Analytics",
        description: order.description,
        order_id: order.orderId,
        prefill: { email: user?.email ?? "" },
        theme: { color: "#FACC15" },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const vRes = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...resp,
              planId,
              productName: planId === "single" ? defaultProduct : "",
            }),
          });
          const vData = (await vRes.json()) as { verified?: boolean; error?: string };
          if (vRes.ok && vData.verified) {
            // Grant ONLY the exact products selected by the buyer (never unlockAll for Pick 6!)
            selectedProducts.forEach(p => unlockProduct(p));
            const nextOwned = [...new Set([...owned, ...selectedProducts])];
            if (user) {
              await saveEntitlements(user.uid, {
                premium,
                owned: nextOwned,
                email: user.email,
                provider: "razorpay",
              });
            }
            setNotice({
              kind: "ok",
              text: `Payment verified via Razorpay — unlocked ${selectedProducts.length} selected product${selectedProducts.length > 1 ? "s" : ""}!`,
            });
          } else {
            setNotice({ kind: "err", text: vData.error ?? "Payment signature verification failed." });
          }
        },
      });
      rzp.open();
    } catch {
      setNotice({ kind: "err", text: "Network error launching Razorpay checkout." });
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="sr-frame mx-auto mt-10 max-w-5xl rounded-3xl bg-[#0B1220]/95 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#22C55E]">
            <ShieldCheck className="h-4 w-4" /> Real Auth &amp; Dual-Gateway Checkout
          </p>
          <h3 className="mt-1 font-display text-[24px] font-bold text-white">
            Firebase Account + Stripe &amp; Razorpay
          </h3>
        </div>

        {/* Auth Status */}
        {user ? (
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#22C55E]/40 bg-[#22C55E]/10 px-4 py-2">
            <User className="h-4 w-4 text-[#22C55E]" />
            <span className="font-head text-[13px] font-bold text-white">{user.email}</span>
            <button
              onClick={() => signOutUser()}
              className="ml-1 rounded-lg border border-white/15 px-2 py-1 text-[12px] text-white/80 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleGoogleSignIn}
            disabled={busy === "auth"}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 font-head text-[13px] font-bold text-white transition hover:border-[#3B82F6] hover:text-[#3B82F6] disabled:opacity-50"
          >
            <User className="h-4 w-4" />
            {busy === "auth" ? "Signing in..." : isFirebaseConfigured ? "Sign in with Google" : "Firebase Keys Pending"}
          </button>
        )}
      </div>

      {/* Plan Toggle */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {[
          {
            id: "single" as PlanId,
            title: "Pick 1 · $4 once (₹349)",
            desc: `Lifetime unlock of ${defaultProduct} + 12-chart customizer + 70% view + PDF print.`,
            accent: "#F97316",
          },
          {
            id: "bundle_6" as PlanId,
            title: "Pick Any 6 · $18 once (₹1,499)",
            desc: "$24 value → save $6 (25% off). Choose any 6 products forever + 12-chart customizer + PDF print.",
            accent: "#FACC15",
          },
        ].map(p => {
          const active = planId === p.id;
          return (
            <button
              key={p.id}
              onClick={() => switchPlan(p.id)}
              className="rounded-2xl border-2 p-4 text-left transition"
              style={{
                borderColor: active ? p.accent : "rgba(255,255,255,0.12)",
                background: active ? `${p.accent}14` : "rgba(255,255,255,0.02)",
              }}
            >
              <p className="font-display text-[18px] font-bold" style={{ color: p.accent }}>
                {p.title}
              </p>
              <p className="mt-1 text-[13px] text-white/80">{p.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Explicit Product Picker (required before checkout!) */}
      <div className="mt-5 rounded-2xl border border-white/10 bg-[#070C18]/70 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-head text-[13px] font-bold text-white">
            Select your {requiredCount === 1 ? "1 product" : "6 products"} to unlock forever
          </p>
          <span
            className="rounded-full px-2.5 py-0.5 font-mono text-[12px] font-bold"
            style={{
              background: selectedProducts.length === requiredCount ? "#22C55E22" : "#FACC1522",
              color: selectedProducts.length === requiredCount ? "#22C55E" : "#FACC15",
            }}
          >
            {selectedProducts.length} / {requiredCount} selected
          </span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {HUBS.flatMap(hub =>
            hub.products.map(prod => {
              const active = selectedProducts.includes(prod.name);
              const disabled = !active && requiredCount > 1 && selectedProducts.length >= requiredCount;
              return (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => toggleProduct(prod.name)}
                  disabled={disabled}
                  className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-[12.5px] font-bold transition disabled:opacity-40"
                  style={{
                    borderColor: active ? "#22C55E" : "rgba(255,255,255,0.12)",
                    background: active ? "rgba(34,197,94,0.14)" : "rgba(255,255,255,0.03)",
                    color: active ? "#22C55E" : "#FFFFFF",
                  }}
                >
                  <span className="truncate">{prod.name}</span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            }),
          )}
        </div>
      </div>

      {/* Dual Gateway Buttons */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button
          onClick={handleStripeCheckout}
          disabled={busy !== null}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#3B82F6] px-5 py-3.5 font-head text-[13.5px] font-black uppercase tracking-wider text-white transition hover:brightness-110 disabled:opacity-50"
        >
          <CreditCard className="h-4 w-4" />
          {busy === "stripe" ? "Opening Stripe..." : "Pay with Stripe (Global Cards)"}
        </button>

        <button
          onClick={handleRazorpayCheckout}
          disabled={busy !== null}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#22C55E] px-5 py-3.5 font-head text-[13.5px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110 disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" />
          {busy === "razorpay" ? "Opening Razorpay..." : "Pay with Razorpay (UPI / India)"}
        </button>
      </div>

      {notice && (
        <div
          className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-[13px] font-medium ${
            notice.kind === "ok"
              ? "border-[#22C55E]/45 bg-[#22C55E]/10 text-[#22C55E]"
              : "border-[#F97316]/45 bg-[#F97316]/10 text-[#F97316]"
          }`}
        >
          {notice.kind === "ok" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}
    </section>
  );
}

