"use client";
import { usePathname } from "next/navigation";

import {
  Page,
  Branches,
  Delivery,
  Questions,
  Departments,
  Steps,
} from "./sections";
import { locations } from "./config";
import { useShop } from "./frame";
import { Journey, Stock } from "./work";
export default function Routes({ id }) {
  const { branch, t, hours } = useShop(),
    route = usePathname().split("/")[1];

  if (id)
    return (
      <Page title={locations[id]}>
        <p>
          {hours} · {id === "karnal-7" ? "Haryana" : "Chandigarh UT"}
        </p>
        <a className="line" href={"/stock/?branch=" + id}>
          {t("View stock and prices", "स्टॉक और दाम", "ਸਟਾਕ ਤੇ ਕੀਮਤਾਂ")} →
        </a>
        <h2>{t("Pharmacy disclosures", "शाखा विवरण", "ਸ਼ਾਖਾ ਦੇ ਵੇਰਵੇ")}</h2>
        <dl>
          {[
            t("Registered firm name", "पंजीकृत फर्म", "ਰਜਿਸਟਰਡ ਫਰਮ"),
            t(
              "Full licensed premises address",
              "लाइसेंस वाले परिसर का पूरा पता",
              "ਲਾਇਸੈਂਸ ਵਾਲੀ ਥਾਂ ਦਾ ਪੂਰਾ ਪਤਾ",
            ),
            t("Drug licence numbers", "औषधि लाइसेंस संख्या", "ਦਵਾਈ ਲਾਇਸੈਂਸ ਨੰਬਰ"),
            t(
              "Licence holder and details",
              "लाइसेंसधारक का विवरण",
              "ਲਾਇਸੈਂਸ ਧਾਰਕ ਦਾ ਵੇਰਵਾ",
            ),
            t("Registered pharmacist", "पंजीकृत फ़ार्मासिस्ट", "ਰਜਿਸਟਰਡ ਫ਼ਾਰਮਾਸਿਸਟ"),
            t(
              "Pharmacy Council registration number",
              "फ़ार्मेसी परिषद पंजीकरण संख्या",
              "ਫ਼ਾਰਮੇਸੀ ਕੌਂਸਲ ਰਜਿਸਟਰੇਸ਼ਨ ਨੰਬਰ",
            ),
            t("Registration authority", "पंजीकरण प्राधिकरण", "ਰਜਿਸਟਰੇਸ਼ਨ ਅਥਾਰਟੀ"),
            t("Approved pharmacist photograph", "स्वीकृत फ़ोटो", "ਮਨਜ਼ੂਰ ਫ਼ੋਟੋ"),
          ].map((v) => (
            <div key={v} className="row">
              <dt>{v}</dt>
              <dd>{t("Awaiting verification", "सत्यापन बाकी", "ਪੁਸ਼ਟੀ ਬਾਕੀ")}</dd>
            </div>
          ))}
        </dl>
        <a href="/contact/" className="line">
          {t("Contact & directions", "सम्पर्क और रास्ता", "ਸੰਪਰਕ ਤੇ ਰਸਤਾ")} →
        </a>
      </Page>
    );
  if (route === "stock")
    return (
      <Page title={t("Stock and prices", "स्टॉक और दाम", "ਸਟਾਕ ਤੇ ਕੀਮਤਾਂ")}>
        <Stock key={branch} branch={branch} />
      </Page>
    );
  if (route === "pharmacies")
    return (
      <main id="main">
        <Branches primary />
        <Delivery />
        <Questions />
      </main>
    );
  if (route === "contact")
    return (
      <Page title={t("Contact a branch", "शाखा से सम्पर्क", "ਸ਼ਾਖਾ ਨਾਲ ਸੰਪਰਕ")}>
        <p>
          {t(
            "Both counters are open day and night. Phone numbers, street addresses and directions will appear here once verified.",
            "दोनों काउंटर दिन-रात खुले हैं। पुष्टि के बाद फ़ोन और पता यहाँ दिखेंगे।",
            "ਦੋਵੇਂ ਕਾਊਂਟਰ ਦਿਨ-ਰਾਤ ਖੁੱਲ੍ਹੇ ਹਨ। ਪੁਸ਼ਟੀ ਮਗਰੋਂ ਫ਼ੋਨ ਤੇ ਪਤਾ ਇੱਥੇ ਦਿਖਣਗੇ।",
          )}
        </p>
        <Branches />
        <a className="line" href="/services/#support">
          {t("Ask about symptoms", "लक्षणों के बारे में पूछें", "ਲੱਛਣਾਂ ਬਾਰੇ ਪੁੱਛੋ")} →
        </a>
      </Page>
    );
  if (route === "policies")
    return (
      <Page title={t("Privacy and terms", "गोपनीयता और शर्तें", "ਨਿੱਜਤਾ ਅਤੇ ਸ਼ਰਤਾਂ")}>
        <p>
          {t(
            "This private preview accepts only preset examples. Requests stay in local memory until the server stops. Branch and language preferences stay in your browser. No personal details, files, payments or messages are accepted.",
            "इस निजी प्रस्तुति में केवल तय उदाहरण हैं। सर्वर बंद होने पर अनुरोध मिट जाते हैं। भाषा और शाखा ब्राउज़र में रहती हैं।",
            "ਇਸ ਨਿੱਜੀ ਪੇਸ਼ਕਾਰੀ ਵਿੱਚ ਸਿਰਫ਼ ਤੈਅ ਉਦਾਹਰਨਾਂ ਹਨ। ਸਰਵਰ ਬੰਦ ਹੋਣ ਤੇ ਬੇਨਤੀਆਂ ਮਿਟ ਜਾਂਦੀਆਂ ਹਨ। ਭਾਸ਼ਾ ਤੇ ਸ਼ਾਖਾ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਰਹਿੰਦੀਆਂ ਹਨ।",
          )}
        </p>
        <Delivery />
        <Questions />
      </Page>
    );
  if (route === "services")
    return (
      <main id="main">
        <div className="wrap serviceTitle">
          <small>{locations[branch]}</small>
          <h1>{t("Healthcare services", "स्वास्थ्य सेवाएँ", "ਸਿਹਤ ਸੇਵਾਵਾਂ")}</h1>
        </div>
        <Departments />
        <PageSection />
      </main>
    );
  if (route === "medicines")
    return (
      <main id="main">
        <section className="wrap block">
          <small>{locations[branch]}</small>
          <h1>{t("Medicines", "दवाइयाँ", "ਦਵਾਈਆਂ")}</h1>
          <p>
            {t(
              "Have a prescription? Bring it to the counter or choose a review below. For a medicine name, strength or pack size, check the latest branch list.",
              "पर्चा काउंटर पर लाएँ या जाँच चुनें। दवा और पैक की जानकारी शाखा की सूची में देखें।",
              "ਪਰਚੀ ਕਾਊਂਟਰ ਤੇ ਲਿਆਓ ਜਾਂ ਜਾਂਚ ਚੁਣੋ। ਦਵਾਈ ਅਤੇ ਪੈਕ ਦੀ ਜਾਣਕਾਰੀ ਸ਼ਾਖਾ ਦੀ ਸੂਚੀ ਵਿੱਚ ਵੇਖੋ।",
            )}
          </p>
          <div className="actions">
            <a className="btn" href="/prescription/">
              {t("Review a prescription", "पर्चे की जाँच", "ਪਰਚੀ ਦੀ ਜਾਂਚ")}
            </a>
            <a className="line" href="/stock/">
              {t("Stock and prices", "स्टॉक और दाम", "ਸਟਾਕ ਤੇ ਕੀਮਤਾਂ")} →
            </a>
          </div>
          <Journey mode="availability" key={branch} />
        </section>
        <Steps />
        <Questions />
      </main>
    );
  return (
    <Page
      title={
        route === "account"
          ? t("Your account", "आपका खाता", "ਤੁਹਾਡਾ ਖਾਤਾ")
          : t("Prescription review", "पर्चे की जाँच", "ਪਰਚੀ ਦੀ ਜਾਂਚ")
      }
    >
      <Journey
        mode={route === "account" ? "account" : "prescription-demo"}
        key={branch}
      />
    </Page>
  );
}
function PageSection() {
  const { t, branch } = useShop();
  return (
    <section id="support" className="wrap block">
      <h2>{t("Pharmacy support", "फ़ार्मेसी सहायता", "ਫ਼ਾਰਮੇਸੀ ਸਹਾਇਤਾ")}</h2>
      <Journey key={branch} mode="symptom-demo" />
      <Journey key={"lab" + branch} mode="lab-demo" />
      <Delivery />
    </section>
  );
}
