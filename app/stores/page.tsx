import type { Metadata } from "next";
import { MapPin, Phone, Clock, CheckCircle2, MessageCircle } from "lucide-react";
import { STORE_LOCATIONS } from "@/data/stores";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Our 3 Stores — Rajkot & Ahmedabad",
  description:
    "Visit Matel Hardware & IQ Hardware in Rajkot, Gujarat and Build 11 Showroom in Ahmedabad, Gujarat.",
};

export default function StoresPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-widest text-rose-800">
          Matel Group Retail Network
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
          3 Hardware Showrooms in 2 Cities
        </h1>
        <p className="text-slate-600 mt-2">
          Experience our smart kitchen models, wardrobe fittings, locks, and adhesives in
          person at Rajkot and Ahmedabad — or message any branch directly on WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {STORE_LOCATIONS.map((store) => (
          <div
            key={store.id}
            className="rounded-3xl border border-slate-200 bg-white p-7 flex flex-col justify-between shadow-xs"
          >
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-bold text-rose-800">
                <MapPin className="h-3.5 w-3.5" />
                {store.city}, {store.state}
              </div>

              <div>
                <h2 className="font-display text-2xl font-extrabold text-slate-900">
                  {store.name}
                </h2>
                <p className="text-xs font-semibold text-amber-700 mt-0.5">
                  {store.role}
                </p>
              </div>

              <div className="space-y-2 text-sm text-slate-600 pt-2">
                <p className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>{store.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>{store.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>{store.hours}</span>
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Showroom Highlights
                </p>
                <ul className="space-y-1.5">
                  {store.specialties.map((spec) => (
                    <li
                      key={spec}
                      className="text-xs text-slate-700 flex items-center gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      {spec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <a
              href={buildGeneralWhatsAppUrl(
                `Hello ${store.name} (${store.city}) team, I want to visit / inquire about Build 11 hardware products.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp {store.name}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
