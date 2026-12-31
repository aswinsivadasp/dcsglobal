import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
import {chromium} from "playwright-core";
import AxeBuilder from "@axe-core/playwright";

const baseURL=process.env.ORIGIN||"http://localhost:5000";
const executablePath=[process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome","/usr/bin/chromium"
].find(p=>p&&existsSync(p));
const browser=await chromium.launch({executablePath});
const context=await browser.newContext({baseURL,reducedMotion:"reduce",viewport:{width:1440,height:960}});
const page=await context.newPage();
page.setDefaultTimeout(7000);
const errors=[];
page.on("pageerror",e=>errors.push(e.message));
page.on("console",message=>{
  if(message.type()==="error" && /hydrated|hydration/i.test(message.text())) {
    errors.push([page.url(),message.text()]);
  }
});
const click=selector=>page.locator(selector).first().click();
async function visit(url){
  const r=await page.goto(url);
  assert.equal(r.status(),200,url);
  await page.evaluate(()=>document.fonts.ready);
}
async function scan(){
  const {violations}=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
  if(violations.length) errors.push([page.url(),...violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,4).map(n=>[n.target,n.failureSummary])])]);
}
async function fit(w){
  await page.setViewportSize({width:w,height:844});
  const width=await page.evaluate(()=>document.documentElement.scrollWidth);
  assert(width<=w,page.url()+" overflow at "+w+": "+width);
}
const chatURL="https://embed.tawk.to/5f2119904eb6fc4a189b0f44/default";
let requests=0, blockChat=false, delayedChat;
// Exercise the embed callbacks locally, without starting a real chat session.
await context.route(/^https?:\/\/(?:[^/]+\.)?tawk\.to\//,async route=>{
  if(route.request().url()!==chatURL) return route.abort();
  requests++;
  if(blockChat) return route.abort("blockedbyclient");
  if(delayedChat) await delayedChat.promise;
  return route.fulfill({
    contentType:"application/javascript",
    headers:{"Access-Control-Allow-Origin":"*"},
    body:`{
      const api=window.Tawk_API;
      let visible=false, maximized=false;
      Object.assign(api,{
        getStatus:()=>"online",
        isChatMaximized:()=>visible && maximized,
        showWidget(){visible=true},
        maximize(){maximized=true;api.onChatMaximized()},
        minimize(){maximized=false;api.onChatMinimized()},
        hideWidget(){if(visible){visible=false;api.onChatHidden?.()}}
      });
      api.onLoad();
    }`,
  });
});
const toggle=page.locator('aside.quick-contact button.contact-toggle[aria-controls="contact-options"]');
const options=page.locator("#contact-options");
const chat=options.locator("button.live-chat");
async function openContacts(){
  await toggle.click();
  await options.waitFor();
  assert.equal(await toggle.getAttribute("aria-expanded"),"true");
  for(const href of ["https://wa.me/919645455581","tel:+919645455504","tel:+971503437297","mailto:info@attestationonline.com"]){
    assert(await options.locator('a[href="'+href+'"]').isVisible(),href);
  }
}
async function testContacts(){
  await openContacts();
  await scan();
  await page.keyboard.press("Escape");
  await options.waitFor({state:"hidden"});
  assert.equal(await toggle.getAttribute("aria-expanded"),"false");
  await openContacts();
  await page.locator("main h1").click();
  await options.waitFor({state:"hidden"});
  for(let i=0;i<2;i++){
    await openContacts();
    assert.equal(requests,i,"Chat should load only on first use");
    if(i===1){
      await page.evaluate(()=>window.Tawk_API.onStatusChange("offline"));
      await chat.filter({hasText:"Leave a message"}).waitFor();
      await options.getByRole("status").filter({hasText:/team is offline/i}).waitFor();
    }
    await chat.click();
    await page.waitForFunction(()=>window.Tawk_API?.isChatMaximized?.());
    await toggle.waitFor({state:"hidden"});
    await page.evaluate(()=>window.Tawk_API.minimize());
    await toggle.waitFor();
  }
  assert.equal(requests,1,"Reopening chat should reuse the widget");
  assert.equal(await page.locator('script[src="'+chatURL+'"]').count(),1);
}
async function testDelayedChat(){
  await visit("/");
  await openContacts();
  // Dismiss the menu before the embed finishes loading.
  delayedChat=Promise.withResolvers();
  await Promise.all([page.waitForRequest(chatURL),chat.click()]);
  await page.keyboard.press("Escape");
  await options.waitFor({state:"hidden"});
  delayedChat.resolve();
  delayedChat=undefined;
  await page.waitForFunction(()=>!!window.Tawk_API?.isChatMaximized);
  assert.equal(await page.evaluate(()=>window.Tawk_API.isChatMaximized()),false);
  await openContacts();
  await chat.click();
  await page.waitForFunction(()=>window.Tawk_API.isChatMaximized());
  await page.evaluate(()=>window.Tawk_API.minimize());
  await toggle.waitFor();
}
async function testBlockedChat(){
  blockChat=true;
  const before=requests;
  await visit("/");
  await openContacts();
  await chat.click();
  await page.locator(".quick-contact [role=status]").filter({hasText:/unavailable/i}).waitFor();
  assert.equal(requests,before+1,"Expected one blocked widget request on the fresh page");
  const email=options.locator('a[href="mailto:info@attestationonline.com"]');
  await email.click({trial:true});
  await email.focus();
  const box=await options.boundingBox();
  const {width,height}=page.viewportSize();
  assert(box.x>=0 && box.y>=0 && box.x+box.width<=width && box.y+box.height<=height,"Contact options exceed the mobile viewport");
  await page.keyboard.press("Escape");
  await options.waitFor({state:"hidden"});
}
try{
  await visit("/");
  await scan();
  await click('[aria-controls="Services"]');
  await page.locator("#Services").waitFor();
  await page.keyboard.press("Escape");
  await page.locator("#Services").waitFor({state:"hidden"});
  await click('[aria-controls="Countries"]');
  await page.locator("#Countries").waitFor();
  assert.equal(await page.locator("#Countries a").count(),7);
  await page.keyboard.press("Escape");
  await page.locator("#Countries").waitFor({state:"hidden"});
  const form=page.locator("#quick-quote");
  await form.locator("select").nth(0).selectOption({label:"Degree certificate"});
  await form.locator("select").nth(1).selectOption({label:"United Arab Emirates"});
  await form.locator("input").fill("123");
  await form.locator("button").click();
  assert(await form.locator("input:invalid").count());
  await form.locator("input").fill("+1 202 555 0143");
  await form.locator("button").click();
  await page.locator("dialog[open] textarea").fill("Issued in India");
  const target=await page.locator("dialog[open] a.green").getAttribute("href");
  const draft=new URL(target);
  assert.equal(draft.host,"wa.me");
  assert.equal(draft.pathname,"/919645455503");
  assert.equal(await page.locator(".bar-chat").getAttribute("href"),"https://wa.me/919645455581");
  assert.match(draft.searchParams.get("text"),/Degree certificate.*United Arab Emirates.*202 555 0143.*India/s);
  assert.match(await page.locator("dialog[open] a.outline").getAttribute("href"),/^mailto:dcsattestation@gmail.com/);
  await scan();
  await click("dialog[open] .edit");
  assert.equal(await page.locator("dialog[open]").count(),0);
  await click(".nav-controls>.red");
  await page.locator("dialog[open] select").nth(0).selectOption({label:"Power of attorney"});
  await page.locator("dialog[open] select").nth(1).selectOption({label:"Canada"});
  await page.locator("dialog[open] input").fill("+1 202 555 0100");
  await click(".vertical-form .btn");
  await page.locator("dialog[open] textarea").waitFor();
  await click("dialog[open] .edit");
  assert.equal(await page.locator("dialog[open] select").first().inputValue(),"Power of attorney");
  await page.keyboard.press("Escape");
  await testContacts();
  await page.getByRole("button",{name:"India",exact:true}).click();
  assert.equal(await page.locator(".office").count(),6);
  await page.getByRole("button",{name:"All offices",exact:true}).click();
  assert.equal(await page.locator(".office").count(),10);
  await click(".faq summary");
  assert(await page.locator(".faq details[open] p").isVisible());
  for(const w of [1920,1366,1152,1024,1001,960,821,768,600,428,390,375,360,320])await fit(w);
  await testDelayedChat();
  await testBlockedChat();
  await fit(390);
  const mobileToggle=page.locator(".mobile-toggle");
  await mobileToggle.press("Enter");
  await page.locator('#navigation a[href="/"]:focus').waitFor();
  await page.keyboard.press("Tab");
  await page.locator('[aria-controls="Services"]:focus').waitFor();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await page.locator("#Services a:focus").waitFor();
  await page.keyboard.press("Escape");
  await page.locator('[aria-controls="Services"]:focus').waitFor();
  await page.locator("#Services").waitFor({state:"hidden"});
  await page.keyboard.press("Escape");
  await page.locator(".mobile-toggle:focus").waitFor();
  assert.equal(await mobileToggle.getAttribute("aria-expanded"),"false");
  await click(".mobile-toggle");
  await click('[aria-controls="Services"]');
  await click('#Services a[href="/apostille-attestation"]');
  await page.waitForURL("**/apostille-attestation");
  await scan();
  assert(await page.locator(".comparison table").isVisible());
  await fit(1366);
  await click(".contact-panel>.red");
  const dialog=page.locator("dialog[open]");
  const close=await dialog.locator(".close").boundingBox();
  const heading=await dialog.locator("h2").boundingBox();
  assert(close.x >= heading.x + heading.width, "Sidebar quote close button overlaps the title");
  await dialog.locator("select").nth(0).selectOption({label:"Degree certificate"});
  await dialog.locator("select").nth(1).selectOption({label:"United Arab Emirates"});
  await dialog.locator("input").fill("+1 202 555 0100");
  await dialog.locator(".vertical-form .btn").click();
  const serviceDraft = new URL(await dialog.locator("a.green").getAttribute("href"));
  assert.match(serviceDraft.searchParams.get("text"),/for Apostille Attestation/);
  await scan();
  await dialog.locator(".close").click();
  await fit(390);
  await click(".search-btn");
  const search=page.locator(".search-box input");
  for (const [query,path] of [
    ["degree certificate","/attestation-of-certificate-details/educational-certificate-attestation"],
    ["United Arab Emirates","/embassy-attestation-details/uae-embassy-attestation"],
    ["United States","/countries-attestation-details/usa-attestation"],
    ["Dubai branches","/contact-us"],
    ["MOFA","/attestation"],
  ]) {
    await search.fill(query);
    await page.locator('.results a[href="'+path+'"]').waitFor();
  }
  await search.fill("degree");
  await page.locator(".search-box [role=status]").filter({hasText:/^1 result$/}).waitFor();
  await search.fill("WES Verification");
  await click('.results a[href="/wes-verification"]');
  await page.waitForURL("**/wes-verification");
  assert.equal(await page.locator(".resources a").count(),2);
  await page.locator(".directory input").fill("United Kingdom");
  assert.equal(await page.locator(".directory-grid a").count(),1);
  assert.match(await page.locator(".directory-grid a").textContent(),/the UK/);
  await page.locator(".directory input").fill("Ireland");
  assert.equal(await page.locator(".directory-grid a").count(),1);
  await click(".directory-grid a");
  await page.waitForURL("**/wes-details/**");
  assert.match(await page.locator("h1").textContent(),/Ireland/);
  for(const path of ["/","/services","/contact-us","/about-us","/news","/embassy-attestation","/attestation-of-certificate","/services-details/company-formation-services-in-uae"]){
    await visit(path);
    for(const w of [320,390,768,1024,1366])await fit(w);
    if(path==="/services"||path==="/contact-us")await scan();
  }
  for(const {source,destination} of [...JSON.parse(readFileSync("data/redirects.json")), {source:"/news-details.php?id=4",destination:"/news-details/launching-new-office"},{source:"/news-details.php?id=5",destination:"/news-details/dcs-global-services-extended-in-all-emirates-of-uae-"}]){
    const r=await context.request.get(source,{maxRedirects:0});
    assert.equal(r.status(),308,source);
    assert.equal(new URL(r.headers().location,baseURL).pathname,destination,source);
  }
  const missing=await context.request.get("/no-such-page");
  assert.equal(missing.status(),404);
  if(errors.length){console.error(JSON.stringify(errors,null,2));process.exitCode=1}
  else console.log("Chromium checks passed for responsive layouts, WCAG scans, navigation, quotes, contact menu, simulated live chat, search, branch filters, FAQ, forms, redirects and 404.");
}finally{await browser.close()}
