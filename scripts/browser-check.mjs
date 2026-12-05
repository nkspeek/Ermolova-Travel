import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
const base=process.env.PREVIEW_URL??"http://127.0.0.1:3111";
const browser=await chromium.launch({channel:"msedge"});
try{
 const desktop=await (await browser.newContext({viewport:{width:1440,height:940}})).newPage();
 const errors=[];desktop.on("pageerror",error=>errors.push(error.message));
 await desktop.goto(base);
 await desktop.locator(".hero img").evaluate(img=>img.decode());
 await desktop.screenshot({path:process.env.TEMP+"/ermolova-desktop.png"});
 assert.equal(await desktop.locator("h1").count(),1);
 const axe=await new AxeBuilder({page:desktop}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
 console.log("Accessibility violations:",JSON.stringify(axe.violations.map(x=>[x.id,x.nodes.map(n=>n.target)])));
 assert.equal(axe.violations.length,0);
 for(const route of ["package-tours","custom-tours","passports","visas","bank-cards","about","reviews","contacts","privacy","consent","robots.txt","sitemap.xml"]){const response=await desktop.request.get(base+"/"+route);assert.equal(response.status(),200,route);}
 assert.equal((await desktop.request.get(base+"/missing-page")).status(),404);
 assert.equal((await desktop.request.post(base+"/api/requests/retry")).status(),401);
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1,hasTouch:true});
 mobile.on("pageerror",error=>errors.push(error.message));
 await mobile.goto(base);
 await mobile.locator(".hero img").evaluate(img=>img.decode());
 await mobile.screenshot({path:process.env.TEMP+"/ermolova-mobile.png"});
 assert(await mobile.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
 await mobile.getByLabel("Меню",{exact:true}).click();
 await mobile.getByRole("navigation",{name:"Мобильная навигация"}).getByRole("link",{name:"Контакты"}).click();
 await mobile.waitForURL("**/contacts");
 await mobile.goto(base);
 await mobile.getByText("Как происходит подбор тура?",{exact:true}).click();
 assert(await mobile.getByText("Оставьте заявку. Менеджер уточнит пожелания и предложит подходящие варианты.").isVisible());
 const submit=mobile.getByRole("button",{name:"Получить индивидуальный подбор"});
 await submit.click();
 assert(await mobile.getByText("Нужно согласие на обработку данных").isVisible());
 await mobile.locator("#request-name").fill("Тест");
 await mobile.locator("#request-phone").fill("89991234567");
 assert.equal(await mobile.locator("#request-phone").inputValue(),"+7 (999) 123-45-67");
 await mobile.getByLabel("Страна или направление").fill("Россия");
 await mobile.getByLabel("Даты тура").fill("15–24 июня");
 await mobile.getByLabel("Количество ночей").fill("9");
 await mobile.getByLabel("Бюджет").fill("По согласованию");
 await mobile.getByRole("checkbox").check();
 const response=mobile.waitForResponse(res=>res.url().endsWith("/api/requests"));
 await submit.click();
 assert.equal((await response).status(),503);
 await mobile.locator("form").getByRole("alert").waitFor();
 assert.equal(await mobile.locator("dialog[open]").count(),0);
 assert.deepEqual(errors,[]);
 console.log("Desktop and mobile, 11 pages, SEO routes, 404, menu, FAQ, validation and unavailable intake passed.");
}finally{await browser.close();}






