export const metadata = {
  title: "RoomSnap AI — Redesign Your Room in Seconds",
  description: "Upload a photo of your room and get stunning AI redesigns instantly. Powered by Replicate AI.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#0E0D0B" }}>
        {children}
      </body>
    </html>
  );
}
