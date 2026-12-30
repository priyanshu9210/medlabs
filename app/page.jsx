"use client";
import { Departments, Steps, Branches, Delivery, Questions } from "./sections";
import { ArrowRight, MapPin, MoveUpRight } from "lucide-react";
import { Mark, useShop } from "./frame";
import { brand } from "./config";
export function Shop() {
  return (
    <div className="shop">
      <img
        alt="Illustrated pharmacy with a striped awning and yellow delivery scooter"
        src="/chemist.webp"
      />
      <Mark />
    </div>
  );
}
export default function Home() {
  const { t } = useShop();
  return (
    <main id="main">
      <section className="sky">
        <div className="hero">
          <div className="copy">
            <small>
              <i />
              Chandigarh &nbsp; / &nbsp; Karnal
            </small>
            <h1>
              {t(
                "Your local pharmacy,",
                "आपके पड़ोस की फ़ार्मेसी,",
                "ਤੁਹਾਡੇ ਨੇੜੇ ਫ਼ਾਰਮੇਸੀ,",
              )}{" "}
              <em>{t("open 24 hours.", "24 घंटे खुली।", "24 ਘੰਟੇ ਖੁੱਲ੍ਹੀ।")}</em>
            </h1>
            <p>
              {t(
                "Bring your prescription to either branch. A pharmacist will check availability and prices before you collect or arrange delivery.",
                "पर्चा काउंटर पर लाएँ या दवा लेने या मँगवाने के लिए जाँच करवाएँ।",
                "ਪਰਚੀ ਕਾਊਂਟਰ ’ਤੇ ਲਿਆਓ ਜਾਂ ਦਵਾਈ ਲੈਣ ਜਾਂ ਮੰਗਵਾਉਣ ਲਈ ਜਾਂਚ ਕਰਵਾਓ।",
              )}
            </p>
            <div className="actions">
              <a className="btn" href="/pharmacies/">
                <MapPin />
                {t("Find a pharmacy", "शाखा खोजें", "ਸ਼ਾਖਾ ਲੱਭੋ")}
              </a>
              <a className="line" href="/medicines/">
                {t("Medicines", "दवाइयाँ", "ਦਵਾਈਆਂ")} <ArrowRight />
              </a>
            </div>
          </div>
          <Shop />
        </div>
      </section>
      <section className="wrap intro">
        <div>
          <small>
            {t("Inside", "परिचय", "ਜਾਣ-ਪਛਾਣ")} {brand}
          </small>
          <h2>{t("More than medicines", "दवा से आगे", "ਦਵਾਈਆਂ ਤੋਂ ਇਲਾਵਾ")}</h2>
        </div>
        <div>
          <p>
            {brand}{" "}
            {t(
              "is an independent chemist in Sector 22, Chandigarh and Sector 7, Karnal. Both counters stay open through the night for prescriptions, first aid and everyday essentials.",
              "की शाखाएँ सेक्टर 22, चंडीगढ़ और सेक्टर 7, करनाल में हैं। दवाइयाँ और प्राथमिक उपचार का सामान दिन-रात उपलब्ध हैं।",
              "ਦੀਆਂ ਸ਼ਾਖਾਵਾਂ ਸੈਕਟਰ 22, ਚੰਡੀਗੜ੍ਹ ਅਤੇ ਸੈਕਟਰ 7, ਕਰਨਾਲ ਵਿੱਚ ਹਨ। ਦਵਾਈਆਂ ਅਤੇ ਮੁੱਢਲੀ ਸਹਾਇਤਾ ਦਾ ਸਾਮਾਨ ਦਿਨ-ਰਾਤ ਮਿਲਦਾ ਹੈ।",
            )}
          </p>
          <a className="line" href="/about/">
            {t("About", "परिचय", "ਜਾਣ-ਪਛਾਣ")} {brand} <MoveUpRight />
          </a>
        </div>
      </section>
      <Departments />
      <Steps />
      <Branches />
      <Delivery />
      <Questions />
    </main>
  );
}
