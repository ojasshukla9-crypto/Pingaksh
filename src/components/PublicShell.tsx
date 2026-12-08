import React from "react";
import { siteConfig } from "@/data/siteConfig";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { FloatingActions } from "./FloatingActions";
import { StructuredData } from "./StructuredData";
import { SmoothScrollProvider } from "./SmoothScrollProvider";

export function PublicShell({
  children,
  transparentNav = false,
}: {
  children: React.ReactNode;
  transparentNav?: boolean;
}) {
  return (
    <SmoothScrollProvider>
      <StructuredData config={siteConfig} />
      <Navbar
        propertyName={siteConfig.propertyName}
        tagline={siteConfig.tagline}
        whatsappNumber={siteConfig.whatsappNumber}
        transparentOnTop={transparentNav}
      />
      <main className="flex-1">{children}</main>
      <Footer config={siteConfig} />
      <FloatingActions
        whatsappNumber={siteConfig.whatsappNumber}
        propertyName={siteConfig.propertyName}
      />
    </SmoothScrollProvider>
  );
}
