import {SiteLink} from "./site-nav";

export default function SiteFooter(){
 const year=new Date().getUTCFullYear();
 return <footer className="global-footer">
  <div className="footer-inner">
   <div className="footer-grid">
    <section aria-label="About this site"><img src="/brand/wordmark.svg" width="136" height="28" alt="medlabs"/><p>Fictional independent chemist.<br/>Private test site. Not an operating pharmacy.</p></section>
    <section aria-labelledby="footer-branches"><h2 id="footer-branches">Demo branches</h2><ul><li>Sector 22, Chandigarh</li><li>Sector 7, Karnal</li></ul><p>Both shown as open 24 hours for demonstration only.</p></section>
    <nav aria-labelledby="footer-links"><h2 id="footer-links">Quick links</h2><ul>
    <li><SiteLink to="/">Landing</SiteLink></li><li><SiteLink to="/home/">Home</SiteLink></li><li><SiteLink to="/about/">About</SiteLink></li><li><SiteLink to="/home/#symptoms">Symptoms enquiry</SiteLink></li><li><SiteLink to="/home/#requests">Saved requests</SiteLink></li><li><SiteLink to="/staff/">Staff demo</SiteLink></li><li><SiteLink to="/about/#privacy">Demo privacy</SiteLink></li>
    </ul></nav>
    <section aria-labelledby="footer-contact"><h2 id="footer-contact">Contact and safety</h2><p>No live contact number or email is available.</p><p>Do not send real symptoms, prescriptions or personal details. The site is not monitored for urgent enquiries.</p></section>
   </div>
   <p className="copyright">© {year} Priyanshu. All rights reserved.</p>
  </div>
 </footer>
}
