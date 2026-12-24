'use client';
import Script from 'next/script';
import { useEffect } from 'react';
import { clarityId, syncConsent, trackClicks, useConsentStore } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { buttonVariants } from './ui/button';

// production only, so local development is not recorded
const isProduction = process.env.NODE_ENV === 'production';

const clarityScript = `(function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${clarityId}");
window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });`;

function acceptConsent() {
  useConsentStore.getState().setConsent('granted');
}

function declineConsent() {
  useConsentStore.getState().setConsent('denied');
}

function resetConsent() {
  const isClarityLoaded = window.clarity !== undefined;
  // removes Clarity's cookies
  window.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
  useConsentStore.getState().setConsent('unset');
  // a loaded script keeps running, a reload drops it
  if (isClarityLoaded) location.reload();
}

// both answers look the same, so neither is pushed
const choices = [
  { label: 'Decline', onClick: declineConsent },
  { label: 'Accept', onClick: acceptConsent },
];

function ClarityScript() {
  return (
    <Script id="analytics" strategy="afterInteractive">
      {clarityScript}
    </Script>
  );
}

/** asks for consent, and loads Clarity once it is given */
export function ConsentBanner() {
  const consent = useConsentStore((state) => state.consent);
  const loaded = useConsentStore((state) => state.loaded);

  // unrelated subscriptions, each returns its own cleanup
  useEffect(trackClicks, []);
  useEffect(syncConsent, []);

  // the server does not know the answer, so it renders neither the banner nor Clarity
  if (!loaded) return null;
  if (consent === 'granted') return isProduction ? <ClarityScript /> : null;
  if (consent === 'denied') return null;

  return (
    <section
      aria-label="Cookie consent"
      className="fixed inset-x-4 bottom-20 z-50 flex flex-col gap-3 rounded-xl border bg-fd-popover p-4 text-sm text-fd-popover-foreground shadow-lg sm:right-auto sm:bottom-4 sm:max-w-sm"
    >
      <p>
        We use cookies from a third-party analytics service to see how this site is used, including
        recordings of your visit.
      </p>
      <div className="grid grid-cols-2 gap-2">
        {choices.map(({ label, onClick }) => (
          <button
            key={label}
            type="button"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
            onClick={onClick}
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}

/** asks again, to change an earlier answer */
export function ConsentSettings({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={cn('text-sm text-fd-muted-foreground underline', className)}
      onClick={resetConsent}
    >
      Cookie settings
    </button>
  );
}
