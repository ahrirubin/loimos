import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const routes=['/','/boka/bastu','/boka/upplevelsepaket','/boka/naturcamping','/boka/hela-loimos','/admin'];
for(const route of routes){
  test('Structure and WCAG automated audit: '+route,async({page})=>{
    await page.goto(route);
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.locator('img:not([alt])').count()).toBe(0);
    const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    expect(results.violations).toEqual([]);
  });
}
test('Start navigation, accessible scroll-to-top and no public admin links',async({page})=>{
  await page.goto('/');
  await expect(page.getByRole('heading',{name:/Nära naturen/})).toBeVisible();
  expect(await page.locator('a[href="/admin"]').count()).toBe(0);
  await page.evaluate(()=>window.scrollTo(0,2000));
  const top=page.getByRole('button',{name:'Till sidans början'});
  await top.focus();
  await expect(top).toBeFocused();
  await top.press('Enter');
  await page.waitForFunction(()=>window.scrollY<15);
});
test('Required booking fields prevent progress and requests are not falsely confirmed',async({page})=>{
  await page.goto('/boka/bastu');
  await page.getByRole('button',{name:/Fortsätt/}).click();
  await expect(page.getByRole('alert')).toContainText('Välj ett datum');
  const tomorrow=new Date(Date.now()+86400000).toISOString().slice(0,10);
  await page.locator('#arrival').fill(tomorrow);
  await page.getByRole('button',{name:/10:00/}).click();
  await page.getByRole('button',{name:/Fortsätt/}).click();
  await expect(page.getByRole('heading',{name:'Dina kontaktuppgifter'})).toBeVisible();
  await page.getByRole('button',{name:'Granska',exact:false}).click();
  await expect(page.getByRole('heading',{name:'Dina kontaktuppgifter'})).toBeVisible();
  await page.locator('#lo-name').fill('Test Person');
  await page.locator('#lo-email').fill('test@example.com');
  await page.getByRole('button',{name:'Granska',exact:false}).click();
  await expect(page.getByRole('heading',{name:'Granska bokningen'})).toBeVisible();
  await page.getByRole('button',{name:'Skicka bokningsförfrågan'}).click();
  await expect(page.getByRole('alert')).toContainText('Bekräfta');
  await page.getByRole('checkbox').check();
  await page.getByRole('button',{name:'Skicka bokningsförfrågan'}).click();
  await expect(page.getByRole('alert')).toContainText(/inte|skicka|konfigurerad|förfrågan/i);
  await expect(page.getByRole('heading',{name:/Tack för din förfrågan/})).toHaveCount(0);
});
test('Mobile menu and booking back navigation',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  const menu=page.getByRole('button',{name:'Öppna menyn'});
  await menu.focus();await menu.press('Enter');
  await expect(page.getByRole('navigation',{name:'Huvudmeny'})).toBeVisible();
  await page.getByRole('link',{name:'Boka',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Boka bastu'})).toBeVisible();
  await page.getByRole('link',{name:'Till startsidan',exact:true}).click();
  await expect(page.getByRole('heading',{name:/Nära naturen/})).toBeVisible();
});
test('Responsive screens do not overflow at narrow widths',async({page})=>{
  for(const path of routes){
    await page.setViewportSize({width:320,height:680});await page.goto(path);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),path).toBe(true);
  }
});
