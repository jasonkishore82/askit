import "./globals.css";

export const metadata = {
  title: "askit",
  description: "Ask questions about your own documents.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="mobile-block">
          <div className="brand">
            <span className="brand-mark">a</span>askit
          </div>
          <p>askit isn&apos;t supported on mobile yet. Please open it on a computer.</p>
        </div>
        <div className="app-root">{children}</div>
      </body>
    </html>
  );
}
