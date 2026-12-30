import SiteFooter from "./site-footer";
import SiteNav from "./site-nav";
import "./styles.css";
export const metadata={title:"medlabs | Local Demo v1",description:"Fictional independent chemist demonstration.",robots:{index:false,follow:false}};
export default function Layout({children}){return <html lang="en-IN"><body><SiteNav/>{children}<SiteFooter/></body></html>}
