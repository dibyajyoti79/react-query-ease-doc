'use client';
import Script from 'next/script';
import { useEffect } from 'react';
import { clarityId, syncConsent, trackClicks, useConsentStore } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { buttonVariants } from './ui/button';

/** asks for consent, and loads Clarity once it is given */
export function ConsentBanner() {
  const { consent, loaded, setConsent } = useConsentStore();

  useEffect(() => trackClicks(), []);
  useEffect(() => syncConsent(), []);

  // the server does not know the answer, so it renders neither the banner nor Clarity
  if (!loaded) return null;

  // production only, so local development is not recorded
  if (consent === 'granted' && process.env.NODE_ENV === 'production') {
    return (
      <Script id="analytics" strategy="afterInteractive">
        {`(function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${clarityId}");
window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });`}
      </Script>
    );
  }

  if (consent !== 'unset') return null;

  return (
    <section
      aria-label="Cookie consent"
      className="fixed inset-x-4 bottom-20 z-50 flex flex-col gap-3 rounded-xl border bg-fd-popover p-4 text-sm text-fd-popover-foreground shadow-lg sm:right-auto sm:bottom-4 sm:max-w-sm"
    >
      <p>
        We use cookies from a third-party analytics service to see how this site is used, including
        recordings of your visit.
      </p>
      {/* both answers look the same, so neither is pushed */}
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            ['denied', 'Decline'],
            ['granted', 'Accept'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
            onClick={() => setConsent(value)}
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
  const setConsent = useConsentStore((state) => state.setConsent);

  return (
    <button
      type="button"
      className={cn('text-sm text-fd-muted-foreground underline', className)}
      onClick={() => {
        const loaded = window.clarity !== undefined;
        // removes Clarity's cookies
        window.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
        setConsent('unset');
        // a loaded script keeps running, a reload drops it
        if (loaded) location.reload();
      }}
    >
      Cookie settings
    </button>
  );
}
