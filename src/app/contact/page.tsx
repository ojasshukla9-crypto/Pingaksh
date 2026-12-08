import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { Mail, MapPin, MessageCircle, Phone, Clock } from "lucide-react";
import { siteConfig, WHATSAPP_GENERAL_MESSAGE } from "@/data/siteConfig";
import { buildWhatsAppEnquiryUrl } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { SectionHeader } from "@/components/Ornament";
import { ContactForm } from "@/components/ContactForm";
import { Reveal } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Contact & Enquiries",
  description:
    "Contact Pingaksh – A Boutique Stay in Badi, Udaipur via phone, WhatsApp reservations desk, email, or stay enquiry form.",
};

export default function ContactPage() {
  const telHref = `tel:${siteConfig.phone.replace(/[^\d+]/g, "")}`;
  const waHref = buildWhatsAppEnquiryUrl(
    siteConfig.whatsappNumber,
    WHATSAPP_GENERAL_MESSAGE
  );

  return (
    <PublicShell>
      <section className="relative overflow-hidden pt-28 pb-14 sm:pt-36 sm:pb-16 bg-ivory-deep border-b border-antique-gold/25">
        <Image
          src="/images/property/contact-banner-b4.webp"
          alt="Heritage doorway with lantern, bougainvillea flowers, and Udaipur lake palace view"
          fill
          priority
          quality={82}
          sizes="100vw"
          className="object-cover object-center banner-drift"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-soft-cream/45 via-soft-cream/80 to-soft-cream/25"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 hero-stagger">
          <SectionHeader
            align="center"
            eyebrow="GET IN TOUCH"
            title="Connect with Pingaksh"
            subtitle="For room reservations, availability or enquiries about your stay, reach our team directly. We’ll be happy to assist with your visit to Pingaksh, a boutique stay in Badi, Udaipur."
          />
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <Reveal variant="fade-up" className="lg:col-span-5 space-y-6">
              <div className="p-6 sm:p-7 bg-ivory-deep royal-frame luxury-card rounded-sm space-y-5">
                <div className="pb-4 border-b border-champagne/50">
                  <p className="text-[11px] uppercase tracking-[0.25em] text-gold-tan font-medium">
                    PLAN YOUR VISIT
                  </p>
                  <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl text-maroon font-semibold">
                    Find Us at Pingaksh
                  </h2>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="w-4 h-4 text-gold-muted shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-charcoal">Property Address</p>
                    <p className="text-muted-ink mt-0.5 leading-relaxed">
                      Plot No. 13, Opposite Police Anveshan Bhawan, Tiger Hills, Badi, Udaipur, Rajasthan – 313011.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm" id="whatsapp-info">
                  <Phone className="w-4 h-4 text-gold-muted shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-charcoal">Phone &amp; WhatsApp Reservations</p>
                    <a
                      href={telHref}
                      className="block mt-0.5 text-maroon font-medium underline underline-offset-4 hover:text-gold-tan transition-colors"
                    >
                      {siteConfig.phone}
                    </a>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 mt-2.5 px-4 py-2 bg-walnut hover:bg-walnut-deep text-soft-cream text-xs uppercase tracking-wider font-semibold rounded-sm transition-all duration-300 hover:-translate-y-0.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      Enquire Now
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <Mail className="w-4 h-4 text-gold-muted shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-charcoal">Email Enquiries</p>
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="block mt-0.5 text-maroon underline underline-offset-4 hover:text-gold-tan transition-colors"
                    >
                      {siteConfig.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-sm">
                  <Clock className="w-4 h-4 text-gold-muted shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-charcoal">Arrival &amp; Departure</p>
                    <p className="text-muted-ink mt-0.5">
                      Check-in: {siteConfig.checkInTime}
                    </p>
                    <p className="text-muted-ink">
                      Check-out: {siteConfig.checkOutTime}
                    </p>
                  </div>
                </div>

                {siteConfig.instagramUrl ||
                siteConfig.facebookUrl ||
                siteConfig.youtubeUrl ? (
                  <div className="pt-3 border-t border-sandstone flex flex-wrap gap-3 text-xs">
                    {siteConfig.instagramUrl ? (
                      <a
                        href={siteConfig.instagramUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 border border-gold/40 text-maroon rounded-sm"
                      >
                        Instagram
                      </a>
                    ) : null}
                    {siteConfig.facebookUrl ? (
                      <a
                        href={siteConfig.facebookUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 border border-gold/40 text-maroon rounded-sm"
                      >
                        Facebook
                      </a>
                    ) : null}
                    {siteConfig.youtubeUrl ? (
                      <a
                        href={siteConfig.youtubeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 border border-gold/40 text-maroon rounded-sm"
                      >
                        YouTube
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="royal-frame luxury-card rounded-sm overflow-hidden bg-white h-64">
                <iframe
                  title="Pingaksh Badi Udaipur Map"
                  src={siteConfig.googleMapsEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </Reveal>

            <Reveal variant="fade-up" delay={140} className="lg:col-span-7">
              <ContactForm />
            </Reveal>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
