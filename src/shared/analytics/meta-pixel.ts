export const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID || "2465360913872941";
const consentKey = "veli.cookies.marketing.v1";
const checkoutKey = "veli.meta.checkout.started.v1";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: (...args: unknown[]) => void;
  }
}

export function hasMarketingConsent() {
  return process.env.NEXT_PUBLIC_VELI_CHECKOUT_PREVIEW !== "1" && typeof window !== "undefined" && window.localStorage.getItem(consentKey) === "accepted";
}

export function getMarketingChoice() {
  return typeof window === "undefined" ? null : window.localStorage.getItem(consentKey);
}

export function setMarketingChoice(accepted: boolean) {
  window.localStorage.setItem(consentKey, accepted ? "accepted" : "rejected");
  window.dispatchEvent(new Event("veli:marketing-consent"));
}

export function initializeMetaPixel() {
  if (!hasMarketingConsent() || !metaPixelId || window.fbq) return;
  // Official Meta Pixel base code, loaded only after consent.
  type PixelFunction = ((...args: unknown[]) => void) & {
    callMethod?: (...args: unknown[]) => void;
    queue: unknown[][];
    push?: (...args: unknown[]) => void;
    loaded?: boolean;
    version?: string;
  };
  const fbq: PixelFunction = function (...args: unknown[]) {
    if (fbq.callMethod) {
      fbq.callMethod(...args);
    } else {
      fbq.queue.push(args);
    }
  } as PixelFunction;
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  window.fbq = fbq;
  window._fbq = fbq;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
  fbq("init", metaPixelId);
}

let lastPagePath: string | null = null;

export function trackMetaPageView(path: string) {
  if (!hasMarketingConsent()) return;
  initializeMetaPixel();
  if (lastPagePath === path) return;
  lastPagePath = path;
  window.fbq?.("track", "PageView");
}

export function trackMetaCheckoutStart() {
  if (!hasMarketingConsent() || window.sessionStorage.getItem(checkoutKey)) return;
  initializeMetaPixel();
  window.sessionStorage.setItem(checkoutKey, "1");
  window.fbq?.("track", "InitiateCheckout");
}

const utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const attributionKey = "veli.marketing.attribution.v1";

export function captureAttribution() {
  if (typeof window === "undefined") return;
  const saved = JSON.parse(window.sessionStorage.getItem(attributionKey) || "{}") as Record<string, string>;
  const params = new URLSearchParams(window.location.search);
  for (const key of utmKeys) {
    const value = (params.get(key) || (key === "utm_source" ? params.get("utm_soruce") : null))?.trim();
    if (value) saved[key] = value.slice(0, 255);
  }
  if (!saved.landing_page) saved.landing_page = (window.location.origin + window.location.pathname).slice(0, 512);
  window.sessionStorage.setItem(attributionKey, JSON.stringify(saved));
}

function readCookie(name: string) {
  const entry = document.cookie.split("; ").find((item) => item.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : "";
}

export function getOrderAttribution() {
  captureAttribution();
  const attribution = JSON.parse(window.sessionStorage.getItem(attributionKey) || "{}") as Record<string, string | boolean>;
  attribution.marketing_consent = hasMarketingConsent();
  if (hasMarketingConsent()) {
    attribution.client_user_agent = navigator.userAgent.slice(0, 512);
    const fbp = readCookie("_fbp");
    const fbc = readCookie("_fbc");
    if (fbp) attribution.fbp = fbp.slice(0, 255);
    if (fbc) attribution.fbc = fbc.slice(0, 255);
  }
  return attribution;
}
