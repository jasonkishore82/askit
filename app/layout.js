import "./globals.css";
import MobileGate from "@/components/MobileGate";

export const metadata = {
  title: "askit",
  description: "Ask questions about your own documents.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <MobileGate />
        <div className="app-root">{children}</div>
      </body>
    </html>
  );
}
