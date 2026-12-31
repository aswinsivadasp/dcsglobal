import type { Metadata } from "next";
import localFont from "next/font/local";
import { Navigation, TopBar } from "@/components/navigation";
import { FloatingContact } from "@/components/floating-contact";
import { Footer } from "@/components/footer";
import { base } from "@/lib/seo";
import "./globals.css";
import "./sections.css";
import "./inner.css";
import "./responsive.css";

const inter=localFont({src:"../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",weight:"100 900",display:"swap",variable:"--inter"});
const manrope=localFont({src:"../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",weight:"200 800",display:"swap",variable:"--manrope"});

export const metadata:Metadata={metadataBase:new URL(base),applicationName:"DCS Global Services",icons:{icon:"/images/favicon.png"}};

export default function RootLayout({children}:{children:React.ReactNode}){
  // Browser ruler extensions can add inline styles to <html> before React hydrates.
  return <html
    lang="en"
    className={inter.variable+" "+manrope.variable}
    data-scroll-behavior="smooth"
    suppressHydrationWarning={process.env.NODE_ENV === "development"}
  >
    <body>
      <a className="skip" href="#content">Skip to content</a>
      <TopBar/><Navigation/>
      <main id="content">{children}</main>
      <Footer/><FloatingContact/>
    </body>
  </html>
}
