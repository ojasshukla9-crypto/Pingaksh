import React from "react";
import { getPublicPropertyConfig } from "@/lib/config";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { FloatingActions } from "./FloatingActions";
import { StructuredData } from "./StructuredData";
import { SmoothScrollProvider } from "./SmoothScrollProvider";

export async function PublicShell({
  children,
  transparentNav = false,
}: {
  children: React.ReactNode;
  transparentNav?: boolean;
}) {
  const config = await getPublicPropertyConfig();

  return (
    <SmoothScrollProvider>
      <StructuredData config={config} />
      <Navbar
        propertyName={config.propertyName}
        tagline={config.tagline}
        transparentOnTop={transparentNav}
      />
      <main className="flex-1">{children}</main>
      <Footer config={config} />
      <FloatingActions
        whatsappNumber={config.whatsappNumber}
        propertyName={config.propertyName}
      />
    </SmoothScrollProvider>
  );
}
