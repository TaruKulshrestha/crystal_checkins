import "./globals.css";

export const metadata = {
  title: "Crystal Check-ins",
  description: "Monthly performance check-ins for the Crystal Group team",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
