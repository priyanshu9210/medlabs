"use client";
import { useShop } from "./frame";
import { locations, brand } from "./config";
import {
  ArrowRight,
  ClipboardList,
  PackageCheck,
  FileCheck2,
  MapPin,
  Truck,
} from "lucide-react";
export function Page({ title, children }) {
  const { branch } = useShop();
  return (
    <main id="main" className="wrap page">
      <small>
        {brand} / {locations[branch]}
      </small>
      <h1>{title}</h1>
      {children}
    </main>
  );
}
export function Departments() {
  const { t } = useShop();
  return (
    <section className="wrap split equipment">
      <img
        src="/equipment.webp"
        alt="Blood pressure monitor, gauze and thermometer"
      />
      <div>
        <small>{t("Home healthcare", "घर पर देखभाल", "ਘਰੇਲੂ ਦੇਖਭਾਲ")}</small>
        <h2>
          {t("For your home medicine cabinet", "घर की ज़रूरतें", "ਘਰ ਦੀਆਂ ਲੋੜਾਂ")}
        </h2>
        {[
          [
            t("Monitoring equipment", "जाँच उपकरण", "ਜਾਂਚ ਉਪਕਰਣ"),
            t(
              "Bring the model number of your monitor to check cuff or test strip compatibility.",
              "कफ़ या स्ट्रिप मिलाने के लिए मीटर का मॉडल बताएं।",
              "ਕੱਫ ਜਾਂ ਸਟ੍ਰਿਪ ਲਈ ਮੀਟਰ ਦਾ ਮਾਡਲ ਦੱਸੋ।",
            ),
          ],
          [
            t("First aid", "प्राथमिक उपचार", "ਮੁੱਢਲੀ ਸਹਾਇਤਾ"),
            t(
              "Check the sizes of dressings, gauze rolls and surgical tape before collection.",
              "पट्टी, गॉज़ और टेप का आकार जाँचें।",
              "ਪੱਟੀ, ਗਾਜ਼ ਅਤੇ ਟੇਪ ਦਾ ਆਕਾਰ ਜਾਂਚੋ।",
            ),
          ],
          [
            t("Everyday care", "रोज़मर्रा की देखभाल", "ਰੋਜ਼ਾਨਾ ਦੇਖਭਾਲ"),
            t(
              "Ask at the counter about oral care, personal hygiene and baby essentials.",
              "दाँतों की देखभाल, स्वच्छता और शिशु उत्पादों के लिए काउंटर पर पूछें।",
              "ਦੰਦਾਂ ਦੀ ਦੇਖਭਾਲ, ਸਫ਼ਾਈ ਅਤੇ ਬੱਚਿਆਂ ਲਈ ਸਾਮਾਨ ਬਾਰੇ ਪੁੱਛੋ।",
            ),
          ],
        ].map(([h, p], i) => (
          <details key={h} open={!i}>
            <summary>{h}</summary>
            <p>{p}</p>
          </details>
        ))}
        <a className="line" href="/services/#support">
          {t("Healthcare services", "स्वास्थ्य सेवाएँ", "ਸਿਹਤ ਸੇਵਾਵਾਂ")} <ArrowRight />
        </a>
      </div>
    </section>
  );
}
export function Steps() {
  let { t } = useShop();
  return (
    <section className="band">
      <div className="wrap">
        <small>{t("Prescriptions", "पर्चे", "ਪਰਚੀਆਂ")}</small>
        <h2>
          {t(
            "From prescription to collection",
            "पर्चे से दवा तक",
            "ਪਰਚੀ ਤੋਂ ਦਵਾਈ ਤੱਕ",
          )}
        </h2>
        <div className="columns">
          {[
            [
              ClipboardList,
              t("Show your prescription", "पर्चा दिखाएँ", "ਪਰਚੀ ਦਿਖਾਓ"),
              t(
                "Choose a branch and bring your prescription or request a review.",
                "शाखा चुनें और पर्चा दिखाएँ या जाँच के लिए भेजें।",
                "ਸ਼ਾਖਾ ਚੁਣੋ ਤੇ ਪਰਚੀ ਦਿਖਾਓ ਜਾਂ ਜਾਂਚ ਲਈ ਭੇਜੋ।",
              ),
            ],
            [
              FileCheck2,
              t(
                "Check with the pharmacist",
                "फ़ार्मासिस्ट से जाँच",
                "ਫ਼ਾਰਮਾਸਿਸਟ ਤੋਂ ਜਾਂਚ",
              ),
              t(
                "The pharmacist verifies the prescription and checks each item against branch stock.",
                "फ़ार्मासिस्ट पर्चे और स्टॉक की जाँच करते हैं।",
                "ਫ਼ਾਰਮਾਸਿਸਟ ਪਰਚੀ ਅਤੇ ਸਟਾਕ ਦੀ ਜਾਂਚ ਕਰਦਾ ਹੈ।",
              ),
            ],
            [
              PackageCheck,
              t("Confirm the total", "कुल कीमत तय करें", "ਕੁੱਲ ਕੀਮਤ ਪੱਕੀ ਕਰੋ"),
              t(
                "Review available items, prices and any delivery fee before agreeing to collect or receive them.",
                "दवा लेने या मँगवाने से पहले कुल दाम और डिलीवरी शुल्क जाँचें।",
                "ਦਵਾਈ ਲੈਣ ਜਾਂ ਮੰਗਵਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਕੀਮਤ ਅਤੇ ਡਿਲੀਵਰੀ ਫੀਸ ਜਾਂਚੋ।",
              ),
            ],
          ].map(([Icon, h, p], i) => (
            <div key={h}>
              <Icon />
              <h3>
                0{i + 1} &nbsp; {h}
              </h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
        <a className="line" href="/prescription/">
          {t("Prescription review", "पर्चे की जाँच", "ਪਰਚੀ ਦੀ ਜਾਂਚ")} <ArrowRight />
        </a>
      </div>
    </section>
  );
}
export function Branches({ primary = false }) {
  const H = primary ? "h1" : "h2";
  const { hours, t } = useShop();
  return (
    <section className="wrap block" id="branches">
      <small>{hours}</small>
      <H>{t("Our pharmacies", "हमारी शाखाएँ", "ਸਾਡੀਆਂ ਸ਼ਾਖਾਵਾਂ")}</H>
      {Object.entries(locations).map(([id, name]) => (
        <div className="row" key={id}>
          <h3>
            <MapPin /> {name}
          </h3>
          <a href={"/stock/?branch=" + id}>
            {t("Stock & prices", "स्टॉक व दाम", "ਸਟਾਕ ਤੇ ਕੀਮਤਾਂ")}
          </a>
          <a href={"/pharmacies/" + id + "/"}>
            {t("Location & licence details", "स्थान और लाइसेंस", "ਪਤਾ ਅਤੇ ਲਾਇਸੈਂਸ")} ↗
          </a>
        </div>
      ))}
    </section>
  );
}
export function Delivery() {
  const { t } = useShop();
  return (
    <section className="wrap deliver">
      <Truck />
      <div>
        <h3>{t("Collect at any hour", "कभी भी दवा लें", "ਕਿਸੇ ਵੀ ਵੇਲੇ ਲਓ")}</h3>
        <p>
          {t(
            "Wait for the branch to confirm your items are ready before you travel.",
            "आने से पहले शाखा से पुष्टि लें।",
            "ਆਉਣ ਤੋਂ ਪਹਿਲਾਂ ਸ਼ਾਖਾ ਤੋਂ ਪੁਸ਼ਟੀ ਲਓ।",
          )}
        </p>
      </div>
      <div>
        <h3>
          {t("Free delivery within 2 km", "2 किमी तक मुफ़्त", "2 ਕਿਮੀ ਤੱਕ ਮੁਫ਼ਤ")}
        </h3>
        <p>
          {t(
            "₹30 per additional km. Confirm distance, fee and timing with your branch.",
            "हर अतिरिक्त किमी के ₹30। समय और शुल्क की पुष्टि करें।",
            "ਹਰ ਵਾਧੂ ਕਿਮੀ ਲਈ ₹30। ਸਮਾਂ ਤੇ ਫੀਸ ਪੱਕੀ ਕਰੋ।",
          )}
        </p>
      </div>
    </section>
  );
}
export function Questions() {
  let { t } = useShop();
  return (
    <section className="wrap block">
      <h2>{t("Before you visit", "आने से पहले", "ਆਉਣ ਤੋਂ ਪਹਿਲਾਂ")}</h2>
      {[
        [
          t(
            "Can I check stock without signing in?",
            "क्या बिना खाते के स्टॉक देख सकते हैं?",
            "ਕੀ ਬਿਨਾਂ ਖਾਤੇ ਤੋਂ ਸਟਾਕ ਵੇਖ ਸਕਦੇ ਹਾਂ?",
          ),
          t(
            "Yes. Open the branch stock list and check the publication date. Listed stock is not reserved.",
            "हाँ। सूची की तारीख देखें। कोई आरक्षण नहीं होता।",
            "ਹਾਂ। ਸੂਚੀ ਦੀ ਤਾਰੀਖ ਵੇਖੋ। ਕੋਈ ਰਾਖਵਾਂਕਰਨ ਨਹੀਂ ਹੁੰਦਾ।",
          ),
        ],
        [
          t(
            "What if only some items are available?",
            "अगर कुछ ही दवाएँ हैं तो?",
            "ਜੇ ਕੁਝ ਦਵਾਈਆਂ ਹੀ ਮਿਲਣ ਤਾਂ?",
          ),
          t(
            "The pharmacist will explain what can be supplied and confirm the revised cost with you.",
            "फ़ार्मासिस्ट उपलब्ध दवाओं और दाम की पुष्टि करेंगे।",
            "ਫ਼ਾਰਮਾਸਿਸਟ ਉਪਲਬਧ ਦਵਾਈਆਂ ਅਤੇ ਕੀਮਤ ਦੱਸੇਗਾ।",
          ),
        ],
        [
          t(
            "Do I need my original prescription?",
            "क्या असली पर्चा चाहिए?",
            "ਕੀ ਅਸਲ ਪਰਚੀ ਚਾਹੀਦੀ ਹੈ?",
          ),
          t(
            "Bring it for collection. Prescription-only medicines require verification before supply.",
            "पर्चा साथ लाएँ। जाँच के बाद ही दवा मिलेगी।",
            "ਪਰਚੀ ਨਾਲ ਲਿਆਓ। ਜਾਂਚ ਤੋਂ ਬਾਅਦ ਹੀ ਦਵਾਈ ਮਿਲੇਗੀ।",
          ),
        ],
      ].map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}
