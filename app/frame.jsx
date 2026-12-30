"use client";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState, useEffect } from "react";
import {
  MapPin,
  Clock3,
  UserRound,
  Languages,
  Menu,
  X,
  Truck,
  ChevronDown,
} from "lucide-react";
import { brand, locations } from "./config";
const C = createContext();
export const useShop = () => useContext(C);
export function Mark() {
  return (
    <span className="mark">
      <svg viewBox="0 0 44 36" fill="none" aria-hidden="true">
        <path
          d="M4 31V12a9 9 0 0 1 18 0v12M22 13a9 9 0 0 1 18 0v18"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="22" cy="31" r="4" fill="#ffbd11" />
      </svg>
      {brand}
    </span>
  );
}
export default function Frame({ children }) {
  const path = usePathname(),
    [menu, M] = useState(false),
    [branch, B] = useState("chandigarh-22"),
    [lang, L] = useState("en");
  useEffect(() => {
    let u = new URLSearchParams(location.search);
    for (let [key, set, options] of [
      ["lang", L, ["en", "hi", "pa"]],
      ["branch", B, Object.keys(locations)],
    ]) {
      let val =
        (key === "branch" &&
          Object.keys(locations).find((id) =>
            location.pathname.includes("/pharmacies/" + id),
          )) ||
        u.get(key) ||
        localStorage[key];
      if (options.includes(val)) {
        set(val);
        localStorage[key] = val;
      }
    }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const t = (en, hi, pa) => ({ en, hi, pa })[lang] || en;
  const nav = [
    ["/", t("Home", "होम", "ਮੁੱਖ")],
    ["/about/", t("About", "हमारे बारे में", "ਸਾਡੇ ਬਾਰੇ")],
    ["/medicines/", t("Medicines", "दवाइयाँ", "ਦਵਾਈਆਂ")],
    ["/services/", t("Healthcare", "स्वास्थ्य सेवाएँ", "ਸਿਹਤ ਸੇਵਾਵਾਂ")],
    ["/pharmacies/", t("Our pharmacies", "हमारी शाखाएँ", "ਸਾਡੀਆਂ ਸ਼ਾਖਾਵਾਂ")],
    ["/contact/", t("Contact", "सम्पर्क", "ਸੰਪਰਕ")],
  ];
  const hours = t("Open 24 hours", "24 घंटे खुला", "24 ਘੰਟੇ ਖੁੱਲ੍ਹਾ");
  function change(k, set, v) {
    if (
      k === "branch" &&
      Object.keys(locations).some((id) =>
        location.pathname.includes("/pharmacies/" + id),
      ) &&
      !location.pathname.includes("/" + v + "/")
    ) {
      location.assign("/pharmacies/" + v + "/");
      return;
    }
    set(v);
    localStorage[k] = v;
    let url = new URL(location.href);
    url.searchParams.set(k, v);
    history.replaceState(history.state, "", url);
  }
  const controls = (
    <div className="controls">
      <label>
        <MapPin />
        <select
          aria-label="Branch"
          value={branch}
          onChange={(e) => change("branch", B, e.target.value)}
        >
          {Object.entries(locations).map(([id, v]) => (
            <option key={id} value={id}>
              {v}
            </option>
          ))}
        </select>
        <ChevronDown />
      </label>
      <label>
        <Languages />
        <select
          aria-label="Language"
          value={lang}
          onChange={(e) => change("lang", L, e.target.value)}
        >
          <option value="en">English</option>
          <option value="hi">हिन्दी</option>
          <option value="pa">ਪੰਜਾਬੀ</option>
        </select>
        <ChevronDown />
      </label>
    </div>
  );
  return (
    <C.Provider
      value={{
        branch,
        lang,
        t,
        hours,
        nav,
        changeBranch: (v) => change("branch", B, v),
      }}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape") M(false);
        }}
      >
        <div className="strip">
          <div className="wrap bar">
            <div className="info">
              <Clock3 />
              {hours}
              <i />
              <Truck />
              {t(
                "Free delivery within 2 km",
                "2 किमी तक मुफ़्त डिलीवरी",
                "2 ਕਿਮੀ ਤੱਕ ਮੁਫ਼ਤ ਡਿਲੀਵਰੀ",
              )}
            </div>
            {controls}
          </div>
        </div>
        <div className="wrap head">
          <a href="/">
            <Mark />
          </a>
          <nav className={menu ? "show" : ""}>
            {nav.map(([url, v]) => (
              <a
                key={url}
                href={url}
                aria-current={url === path ? "page" : undefined}
              >
                {v}
              </a>
            ))}
          </nav>
          <a className="account" href="/account/" aria-label="Account">
            <UserRound />
            <span>{t("Account", "खाता", "ਖਾਤਾ")}</span>
          </a>
          <button
            className="toggle"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => M(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        <div className="mobile">{controls}</div>
      </header>
      {children}
      <footer>
        <div className="wrap">
          <div className="columns">
            <div>
              <Mark />
              <p>
                {hours}
                <br />
                Sector 22, Chandigarh
                <br />
                Sector 7, Karnal
              </p>
              <a href="/contact/">{nav[5][1]} →</a>
            </div>
            <div>
              {nav.slice(0, 5).map(([url, name]) => (
                <a href={url} key={url}>
                  {name}
                </a>
              ))}
            </div>
            <div>
              <a href="/prescription/">
                {t("Prescription review", "पर्चे की जाँच", "ਪਰਚੀ ਦੀ ਜਾਂਚ")}
              </a>
              <a href="/stock/">
                {t("Stock and prices", "स्टॉक और दाम", "ਸਟਾਕ ਅਤੇ ਕੀਮਤਾਂ")}
              </a>
              <a href="/pharmacies/#branches">
                {t("Branch disclosures", "शाखा विवरण", "ਸ਼ਾਖਾ ਦੇ ਵੇਰਵੇ")}
              </a>
              <a href="/account/">{t("Account", "खाता", "ਖਾਤਾ")}</a>
              <a href="/policies/">
                {t(
                  "Privacy, delivery & terms",
                  "गोपनीयता, डिलीवरी और शर्तें",
                  "ਨਿੱਜਤਾ, ਡਿਲੀਵਰੀ ਤੇ ਸ਼ਰਤਾਂ",
                )}
              </a>
            </div>
          </div>
          <hr />
          <p>
            {t(
              "Private presentation · Illustrations and test data only · No orders or medical advice",
              "निजी प्रस्तुति · केवल उदाहरण · कोई ऑर्डर या चिकित्सा सलाह नहीं",
              "ਨਿੱਜੀ ਪੇਸ਼ਕਾਰੀ · ਸਿਰਫ਼ ਉਦਾਹਰਨਾਂ · ਕੋਈ ਆਰਡਰ ਜਾਂ ਡਾਕਟਰੀ ਸਲਾਹ ਨਹੀਂ",
            )}
          </p>
          <p>© 2026 {brand} · Priyanshu. All rights reserved.</p>
        </div>
      </footer>
    </C.Provider>
  );
}
