import type { Metadata } from "next";
import "../styles/portaal.css";

// Het klantenportaal: achter een login, dus niet in Google en niet in de sitemap.
export const metadata: Metadata = {
  title: { default: "Klantenportaal | W3BVISION", template: "%s | Klantenportaal W3BVISION" },
  description:
    "Het klantenportaal van W3BVISION: je project, aanvragen, maandrapporten, facturen en bestanden.",
  robots: { index: false, follow: false },
};

export default function PortaalLayout({ children }: { children: React.ReactNode }) {
  return children;
}
