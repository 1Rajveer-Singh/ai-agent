import { Inter, Poppins } from "next/font/google";
import { StackProvider, StackTheme } from "@stackframe/stack";
import { stackClientApp } from "../stack/client";
import Provider from "./provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const poppins = Poppins({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"]
});

export const metadata = {
  title: "Brane Storm - AI Learning & Coaching Platform",
  description: "Your personal AI coaching platform for interviews, lectures, language learning, and meditation",
  icons: {
    icon: "/logo.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${poppins.className} antialiased`}>
        <StackProvider app={stackClientApp}>
          <StackTheme>
            <Provider>
              {children}
              <Toaster />
            </Provider>
          </StackTheme>
        </StackProvider>
      </body>
    </html>
  );
}
