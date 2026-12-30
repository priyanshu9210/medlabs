"use client";
export const queueLabels={
 en:["Test mode · no real customer data","Saved requests","See requests","Refresh","No saved requests yet.","Loading…","Could not load requests. Try again.","Submitted","Under review","Closed","Start review","Close request","All branches","Availability","Sample prescription","Saving…","Request saved","Could not save the request. Try again.","Show test dashboard"],
 hi:["परीक्षण मोड · असली ग्राहक डेटा नहीं","सहेजी गई पूछताछ","अनुरोध देखें","फिर लोड करें","अभी कोई अनुरोध नहीं है।","लोड हो रहा है…","अनुरोध नहीं दिख सके। फिर कोशिश करें।","भेजा गया","जाँच जारी","बंद","जाँच शुरू करें","अनुरोध बंद करें","सभी शाखाएँ","उपलब्धता","नमूना पर्चा","सहेजा जा रहा है…","अनुरोध सहेजा गया","अनुरोध नहीं सहेजा गया। फिर कोशिश करें।","परीक्षण डैशबोर्ड देखें"],
 pa:["ਟੈਸਟ ਮੋਡ · ਅਸਲੀ ਗਾਹਕ ਡਾਟਾ ਨਹੀਂ","ਸੰਭਾਲੀਆਂ ਬੇਨਤੀਆਂ","ਬੇਨਤੀਆਂ ਵੇਖੋ","ਮੁੜ ਲੋਡ ਕਰੋ","ਅਜੇ ਕੋਈ ਬੇਨਤੀ ਨਹੀਂ ਹੈ।","ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…","ਬੇਨਤੀਆਂ ਨਹੀਂ ਲੋਡ ਹੋਈਆਂ। ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।","ਭੇਜੀ ਗਈ","ਸਮੀਖਿਆ ਜਾਰੀ","ਬੰਦ","ਸਮੀਖਿਆ ਸ਼ੁਰੂ ਕਰੋ","ਬੇਨਤੀ ਬੰਦ ਕਰੋ","ਸਾਰੀਆਂ ਸ਼ਾਖਾਵਾਂ","ਉਪਲਬਧਤਾ","ਨਮੂਨਾ ਪਰਚੀ","ਸੰਭਾਲਿਆ ਜਾ ਰਿਹਾ ਹੈ…","ਬੇਨਤੀ ਸੰਭਾਲੀ ਗਈ","ਬੇਨਤੀ ਨਹੀਂ ਸੰਭਾਲੀ ਗਈ। ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।","ਟੈਸਟ ਡੈਸ਼ਬੋਰਡ ਵੇਖੋ"]
};
export async function queueAPI(method="GET",data,path="/api/requests"){
 const response=await fetch(path,{method,cache:"no-store",...(data?{headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}:{})});
 if(!response.ok){const {error}=await response.json().catch(()=>({}));throw Object.assign(new Error(error||"The test service is unavailable."),{status:response.status});}
 return response.json();
}
