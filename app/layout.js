import "./globals.css";

export const metadata = {
  title: "Clarify — Clinical AI Assistant",
  description: "Clinical documentation assistant for therapists",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
