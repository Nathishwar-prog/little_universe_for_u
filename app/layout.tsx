import "./style.css";
export const metadata = {
  title: "A Little Universe For You",
  description: "A playable birthday adventure beneath the stars.",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
