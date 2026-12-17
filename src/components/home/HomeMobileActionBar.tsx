import type { HomeData } from "@/data/home.schema";

type Props = {
  data: HomeData;
  contactVisible: boolean;
};

export function HomeMobileActionBar({ data, contactVisible }: Props) {
  if (contactVisible) return null;
  const whatsapp = data.contact.channels.find((channel) => channel.id === "whatsapp");

  return (
    <aside className="home-mobile-action-bar" aria-label="Contact shortcuts">
      {whatsapp && (
        <a href={whatsapp.href} target="_blank" rel="noreferrer" className="home-mobile-whatsapp">
          {data.ui.mobileWhatsAppLabel}
        </a>
      )}
      <a href={data.nav.cta.target} className="home-mobile-audit">
        {data.nav.cta.label}
      </a>
    </aside>
  );
}
