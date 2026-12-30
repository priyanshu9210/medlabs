"use client";
import { brand } from "../config";
import { Page, Branches, Delivery } from "../sections";
import { useShop } from "../frame";
import { Shop } from "../page";
export default function About() {
  const { t } = useShop();
  return (
    <Page title={t("About", "परिचय", "ਜਾਣ-ਪਛਾਣ") + " " + brand}>
      <div className="split">
        <div>
          <h2>
            {t(
              "Two counters, day and night",
              "दो शाखाएँ, दिन-रात",
              "ਦੋ ਸ਼ਾਖਾਵਾਂ, ਦਿਨ-ਰਾਤ",
            )}
          </h2>
          <p>
            {brand}{" "}
            {t(
              "is an independent neighbourhood chemist serving Chandigarh and Karnal. Walk in with a prescription, ask about a particular pack size or bring the model number of a device you use at home.",
              "चंडीगढ़ और करनाल में एक स्थानीय केमिस्ट है। पर्चा, पैक का आकार या उपकरण का मॉडल लेकर आएँ।",
              "ਚੰਡੀਗੜ੍ਹ ਅਤੇ ਕਰਨਾਲ ਦਾ ਸਥਾਨਕ ਕੈਮਿਸਟ ਹੈ। ਪਰਚੀ, ਪੈਕ ਦਾ ਆਕਾਰ ਜਾਂ ਉਪਕਰਣ ਦਾ ਮਾਡਲ ਲਿਆਓ।",
            )}
          </p>
          <h3>
            {t("What the counter checks", "काउंटर पर जाँच", "ਕਾਊਂਟਰ ’ਤੇ ਜਾਂਚ")}
          </h3>
          <p>
            {t(
              "Stock is checked separately at each branch. If a strength is unclear or a pack is missing, the pharmacist will raise it before you agree to a price. No automatic substitutions.",
              "हर शाखा का स्टॉक अलग है। अस्पष्ट पर्चे पर पहले पुष्टि होगी। दवा अपने आप नहीं बदली जाएगी।",
              "ਹਰ ਸ਼ਾਖਾ ਦਾ ਸਟਾਕ ਵੱਖਰਾ ਹੈ। ਅਸਪਸ਼ਟ ਪਰਚੀ ਦੀ ਪਹਿਲਾਂ ਪੁਸ਼ਟੀ ਹੋਵੇਗੀ। ਦਵਾਈ ਆਪਣੇ ਆਪ ਨਹੀਂ ਬਦਲੀ ਜਾਵੇਗੀ।",
            )}
          </p>
        </div>
        <Shop />
      </div>
      <Branches />
      <Delivery />
    </Page>
  );
}
