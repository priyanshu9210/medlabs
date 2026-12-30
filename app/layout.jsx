import "./styles.css";
import { brand } from "./config";
import Frame from "./frame";
export const metadata = {
  title: brand + " | 24-hour neighbourhood pharmacy",
  description:
    "Medicines, home healthcare and collection in Chandigarh and Karnal.",
  robots: { index: false, follow: false },
};
export default function Layout({ children }) {
  return (
    <html lang="en-IN">
      <body>
        <Frame>{children}</Frame>
      </body>
    </html>
  );
}
