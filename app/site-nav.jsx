"use client";
import {usePathname} from "next/navigation";
const items=[["/","Landing"],["/home/","Home"],["/about/","About"],["/home/#requests","Saved requests"],["/staff/","Staff demo"]];
function localLink(event,to){
 if(event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
 const next=new URL(to,location.origin),now=new URL(location.href);
 for(const key of ["lang","branch"])if(now.searchParams.has(key))next.searchParams.set(key,now.searchParams.get(key));
 if(location.pathname===next.pathname && location.search===next.search)return;
 if(next.href!==event.currentTarget.href){event.preventDefault();location.assign(next.href)}
}
export function SiteLink({to,children,...props}){return <a href={to} onClick={e=>localLink(e,to)} {...props}>{children}</a>}
export default function SiteNav(){
 const path=usePathname()||"/",norm=path.replace(/\/$/,"")||"/";
 return <header className="site-header"><div className="site-nav"><SiteLink className="site-logo" to="/" aria-label="medlabs landing"><img src="/brand/wordmark.svg" alt="medlabs" width="144" height="28"/></SiteLink><nav aria-label="Main navigation"><ul>{items.map(([url,label])=><li key={url}><SiteLink to={url} aria-current={!url.includes("#")&&norm===(url.replace(/\/$/,"")||"/")?"page":undefined}>{label}</SiteLink></li>)}</ul></nav></div></header>
}
