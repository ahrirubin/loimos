import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const routes=['/','/boka','/boka/bastu','/boka/upplevelsepaket','/boka/naturcamping','/boka/hela-loimos','/admin'];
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
  await page.getByRole('button',{name:'Bekräfta bokning'}).click();
  await expect(page.getByRole('heading',{name:'Tack för din bokning!'})).toBeVisible();
  await expect(page.getByText('Prototypvisning – ingen bokning har skickats.')).toBeVisible();
});
test('Mobile menu and booking back navigation',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  const menu=page.getByRole('button',{name:'Öppna menyn'});
  await menu.focus();await menu.press('Enter');
  await expect(page.getByRole('navigation',{name:'Huvudmeny'})).toBeVisible();
  await page.getByRole('link',{name:'Boka',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Välj din upplevelse'})).toBeVisible();
  await page.getByRole('link',{name:'Till startsidan',exact:true}).click();
  await expect(page.getByRole('heading',{name:/Nära naturen/})).toBeVisible();
});
test('Responsive screens do not overflow at narrow widths',async({page})=>{
  for(const path of routes){
    await page.setViewportSize({width:320,height:680});await page.goto(path);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),path).toBe(true);
  }
});

test('Sauna time tiles show a full slot and selection labels at upper right',async({page})=>{
  await page.goto('/boka/bastu');
  const times=page.getByRole('group',{name:'Välj önskad tid'});
  await expect(times.getByRole('button',{name:/14:00/})).toBeDisabled();
  await expect(times.getByRole('button',{name:/14:00/})).toContainText('Fullbokat');
  await times.getByRole('button',{name:/10:00/}).click();
  await expect(times.getByRole('button',{name:/10:00/})).toContainText('Vald');
});
test('Guest count capacity guidance is shown immediately',async({page})=>{
  await page.goto('/boka/bastu?val=privat');
  await page.locator('#people').fill('11');
  await expect(page.locator('#people-guidance')).toContainText('högst 10 personer');
  await page.getByRole('button',{name:/Fortsätt/}).click();
  await expect(page.getByRole('alert').last()).toContainText('högst 10 personer');
});
test('Other occasion reveals a required description field',async({page})=>{
  await page.goto('/boka/hela-loimos');
  await page.locator('#occasion').selectOption('Annat');
  await expect(page.locator('#lo-other-occasion')).toBeVisible();
  await expect(page.locator('#lo-other-occasion')).toHaveAttribute('required','');
  await page.locator('#occasion').selectOption('Bröllop');
  await expect(page.locator('#lo-other-occasion')).toHaveCount(0);
});
test('Admin info button closes details and list fills available width',async({page})=>{
  await page.goto('/admin');
  const grid=page.locator('.lo-admin-grid');
  await expect(page.getByRole('region',{name:'Bokningsdetaljer'})).toBeVisible();
  await page.locator('.lo-admin-item').filter({hasText:'Gemensam bastu'}).click();
  await expect(grid).toHaveClass(/no-details/);
  await expect(page.getByRole('region',{name:'Bokningsdetaljer'})).toHaveCount(0);
  await page.locator('.lo-admin-item').filter({hasText:'Gemensam bastu'}).click();
  await expect(page.getByRole('region',{name:'Bokningsdetaljer'})).toBeVisible();
  await page.getByRole('combobox',{name:'Filtrera kategorier'}).selectOption('Camping');
  await expect(page.locator('.lo-admin-item').filter({hasText:'Gemensam bastu'})).toHaveCount(0);
});
test('Footer has the Figma wave and no extra Hitta hit column',async({page})=>{
  await page.goto('/');
  const footer=page.locator('footer');
  await expect(footer.getByText('Bastuträdgård · Holmön · Västerbotten')).toBeVisible();
  await expect(footer.getByRole('heading',{name:'Hitta hit'})).toHaveCount(0);
  expect(await footer.evaluate(el=>getComputedStyle(el,'::before').backgroundImage)).toContain('footer-wave.svg');
  expect(await page.locator('.figma-quick a img').count()).toBe(0);
  expect(await page.locator('.figma-quick img').count()).toBe(3);
});

test('Admin return-to-home link stays visible on long bookings pages',async({page})=>{
 await page.setViewportSize({width:1440,height:768});
 await page.goto('/admin');
 const home=page.getByRole('link',{name:'Till startsidan',exact:true});
 await expect(home).toBeVisible();
 await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
 await expect(home).toBeInViewport();
 await home.click();
 await expect(page.getByRole('heading',{name:/Nära naturen/})).toBeVisible();
});

test('Footer logo remains fully visible and correctly sized',async({page})=>{
  for(const width of [1440,768,390]){
    await page.setViewportSize({width,height:820});
    await page.goto('/');
    const logo=page.locator('.lo-footer-logo');
    const metrics=await logo.evaluate(el=>({fontSize:parseFloat(getComputedStyle(el).fontSize),left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right,width:innerWidth}));
    expect(metrics.fontSize).toBeLessThanOrEqual(67);
    expect(metrics.left).toBeGreaterThanOrEqual(0);
    expect(metrics.right).toBeLessThanOrEqual(metrics.width);
    expect(await page.locator('.lo-figma-footer').evaluate(el=>getComputedStyle(el,'::before').backgroundColor)).toBe('rgb(32, 88, 70)');
  }
});

test('Quote-only booking shows its quotation label exactly once',async({page})=>{
  await page.goto('/boka/hela-loimos');
  const summary=page.getByRole('complementary',{name:'Sammanfattning av din bokning'});
  await expect(summary.getByText('Pris enligt offert',{exact:true})).toHaveCount(1);
});
test('Mobile admin details open as fixed bottom-sheet overlay, can close, and status is centered',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/admin');
  const list=page.locator('.lo-admin-list');
  const details=page.getByRole('dialog',{name:'Bokningsdetaljer'});
  await expect(details).toHaveCount(0);
  await page.locator('.lo-admin-item').filter({hasText:'Gemensam bastu'}).click();
  await expect(details).toBeVisible();
  await expect(page.locator('.lo-admin-backdrop')).toBeVisible();
  const geometry=await details.evaluate(el=>({position:getComputedStyle(el).position,bottom:Math.round(innerHeight-el.getBoundingClientRect().bottom),maxHeight:parseFloat(getComputedStyle(el).maxHeight)}));
  expect(geometry.position).toBe('fixed');
  expect(Math.abs(geometry.bottom)).toBeLessThanOrEqual(1);
  expect(geometry.maxHeight).toBeLessThanOrEqual(844);
  const status=details.locator('.lo-admin-status.new');
  await expect(status).toBeVisible();
  expect(await status.evaluate(el=>getComputedStyle(el).textAlign)).toBe('center');
  await details.getByRole('button',{name:'Stäng bokningsdetaljer'}).click();
  await expect(details).toHaveCount(0);
  await expect(list).toBeVisible();
  await page.locator('.lo-admin-item').filter({hasText:'Gemensam bastu'}).click();
  await page.keyboard.press('Escape');
  await expect(details).toHaveCount(0);
});

test('Figma mobile sheet matches reference spacing, status badges and card order',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/admin');
 await page.locator('.lo-admin-item').filter({hasText:'Gemensam bastu'}).click();
 const sheet=page.getByRole('dialog',{name:'Bokningsdetaljer'});
 await expect(sheet).toBeVisible();
 const metrics=await sheet.evaluate(el=>{
  const cards=[...el.querySelectorAll('.lo-admin-party-card')];
  const title=el.querySelector('.lo-admin-detail-head h2');
  const css=getComputedStyle(el);
  return {top:el.getBoundingClientRect().top,left:el.getBoundingClientRect().left,
    width:el.getBoundingClientRect().width,paddingLeft:parseFloat(css.paddingLeft),
    radius:parseFloat(css.borderTopLeftRadius),fontSize:parseFloat(getComputedStyle(title).fontSize),
    cards:cards.map(c=>({height:c.getBoundingClientRect().height,marginBottom:getComputedStyle(c).marginBottom})),
    badges:[...el.querySelectorAll('.lo-admin-status')].map(e=>({text:e.textContent.trim(),tag:e.tagName,textAlign:getComputedStyle(e).textAlign}))
  };
 });
 expect(metrics.width).toBe(390);
 expect(metrics.left).toBe(0);
 expect(metrics.paddingLeft).toBe(20);
 expect(metrics.radius).toBe(20);
 expect(metrics.fontSize).toBe(24);
 expect(metrics.cards).toHaveLength(3);
 expect(metrics.badges.map(x=>x.text)).toEqual(['Bekräftad','Väntar på svar','Ny förfrågan']);
 expect(metrics.badges.every(x=>x.tag==='BUTTON'&&x.textAlign==='center')).toBe(true);
 await sheet.getByRole('button',{name:/Ändra status för LO-1003/}).click();
 await expect(sheet.getByRole('button',{name:/Ändra status för LO-1003/})).toContainText('Bekräftad');
});

test('Short mobile admin sheet fits content without requiring scrolling',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/admin');
  await page.getByRole('button',{name:'Visa filter'}).click();
  await page.getByRole('combobox',{name:'Filtrera kategorier'}).selectOption('Upplevelsepaket');
  await page.locator('.lo-admin-item').filter({hasText:'Romantisk getaway'}).click();
  const sheet=page.getByRole('dialog',{name:'Bokningsdetaljer'});
  await expect(sheet).toBeVisible();
  const geometry=await sheet.evaluate(el=>({
    scrollHeight:el.scrollHeight,
    clientHeight:el.clientHeight,
    documentText:el.innerText,
    bottom:Math.round(innerHeight-el.getBoundingClientRect().bottom)
  }));
  expect(geometry.scrollHeight).toBeLessThanOrEqual(geometry.clientHeight+1);
  expect(geometry.bottom).toBe(0);
  expect(geometry.documentText).not.toContain('Demodata från designen');
});

test('Camping categories do not repeat dates in list metadata or details', async ({page})=>{
  await page.goto('/admin');
  const camping=page.locator('.lo-admin-list section').filter({has:page.getByRole('heading',{name:'Camping'})});
  const first=camping.locator('.lo-admin-item').first();
  await expect(first).toContainText('14 augusti');
  await expect(first.locator('small')).toHaveCount(1);
  await expect(first.locator('small')).toContainText('3 sällskap · 6 personer');
  await first.click();
  const details=page.getByRole('region',{name:'Bokningsdetaljer'});
  await expect(details.getByRole('heading',{name:'14 augusti'})).toBeVisible();
  await expect(details.locator('p').first()).not.toContainText('14 augusti 2027');
  const reset=page.locator('.lo-admin-list section').filter({has:page.getByRole('heading',{name:'Upplevelsepaket'})}).locator('.lo-admin-item').first();
  await expect(reset.locator('small')).toHaveCount(1);
  await expect(reset.locator('small')).toContainText('21–22 aug · 2 sällskap');
});
test('Figma mobile admin search and compact filters',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/admin');
  await expect(page.locator('.lo-admin-mobile-head')).toBeVisible();
  await expect(page.getByRole('button',{name:'Visa filter'})).toBeVisible();
  await expect(page.getByRole('combobox',{name:'Filtrera kategorier'})).toBeHidden();
  await page.getByRole('button',{name:'Visa filter'}).click();
  await expect(page.getByRole('combobox',{name:'Filtrera kategorier'})).toBeVisible();
  await page.getByRole('button',{name:'Dölj filter'}).click();
  await expect(page.getByRole('combobox',{name:'Filtrera kategorier'})).toBeHidden();
});
test('Mobile booking first-step matches Figma option and slot hierarchy',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/boka/bastu');
  const pills=page.locator('.lo-choice-pills');
  const orientation=await pills.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(orientation).toBe(1);
  const slots=page.locator('.lo-time-grid button');
  await expect(slots.first()).toContainText('4 platser kvar');
  await expect(slots.nth(1)).toContainText('8 platser kvar');
  await expect(slots.last()).toContainText('Fullbokat');
  await expect(page.getByRole('button',{name:/Fortsätt/})).toBeVisible();
});

test('Sauna time labels are plain text and only status has pill styling on mobile and desktop',async({page})=>{
  for(const width of [390,1440]){
    await page.setViewportSize({width,height:844});
    await page.goto('/boka/bastu');
    await expect(page.getByText('Lediga tider',{exact:true})).toBeVisible();
    await expect(page.getByText('Exempeltid',{exact:true})).toHaveCount(0);
    const slot=page.locator('.lo-time-grid button').first();
    const hour=slot.locator('.lo-time-hour');
    const status=slot.locator('.lo-time-state');
    const styles=await slot.evaluate(el=>{
      const hour=el.querySelector('.lo-time-hour'),badge=el.querySelector('.lo-time-state');
      return {hourBorder:getComputedStyle(hour).borderTopWidth,hourRadius:getComputedStyle(hour).borderTopLeftRadius,
        hourBackground:getComputedStyle(hour).backgroundColor,badgeBorder:getComputedStyle(badge).borderTopWidth,
        badgeRadius:getComputedStyle(badge).borderTopLeftRadius,hourWidth:hour.getBoundingClientRect().width,
        buttonWidth:el.getBoundingClientRect().width};
    });
    expect(styles.hourBorder).toBe('0px');
    expect(styles.hourRadius).toBe('0px');
    expect(styles.hourBackground).toBe('rgba(0, 0, 0, 0)');
    expect(styles.badgeBorder).not.toBe('0px');
    expect(styles.badgeRadius).not.toBe('0px');
    await expect(hour).toContainText('12:00–13:30');
    await expect(status).toHaveText('Välj');
  }
});

test('Home cards reflect Figma card structure at desktop and mobile',async({page})=>{
  for(const width of [1440,440]){
    await page.setViewportSize({width,height:900});
    await page.goto('/');
    const sauna=page.locator('.figma-sauna-options article').first();
    const meta=sauna.locator('.figma-meta');
    const activity=page.locator('.figma-offer--activities');
    const event=page.locator('.figma-event-card').first();
    const saunaCSS=await sauna.evaluate(el=>{
      const meta=el.querySelector('.figma-meta');
      return {radius:getComputedStyle(el).borderTopLeftRadius,
        direction:getComputedStyle(meta).flexDirection,
        border:getComputedStyle(meta).borderTopWidth,
        size:parseFloat(getComputedStyle(el.querySelector('h3')).fontSize)};
    });
    expect(saunaCSS.radius).toBe('28px');
    expect(saunaCSS.direction).toBe('column');
    expect(saunaCSS.border).toBe('0px');
    expect(saunaCSS.size).toBe(width===1440?30:24);
    const activityCSS=await activity.evaluate(el=>{
      const img=el.querySelector('img');const info=el.querySelector('div');
      return {fit:getComputedStyle(img).objectFit,
        radius:getComputedStyle(el).borderTopLeftRadius,
        direction:getComputedStyle(el.querySelector('.figma-meta')).flexDirection,
        title:parseFloat(getComputedStyle(el.querySelector('h3')).fontSize)};
    });
    expect(activityCSS.fit).toBe('contain');
    expect(activityCSS.radius).toBe('28px');
    expect(activityCSS.direction).toBe(width===1440?'row':'column');
    expect(activityCSS.title).toBe(width===1440?30:24);
    const eventCSS=await event.evaluate(el=>({
      radius:getComputedStyle(el).borderTopLeftRadius,
      bottomDirection:getComputedStyle(el.querySelector('.figma-meta')).flexDirection,
      title:parseFloat(getComputedStyle(el.querySelector('h3')).fontSize),
      imageRatio:getComputedStyle(el.querySelector('img')).aspectRatio
    }));
    expect(eventCSS.radius).toBe('26px');
    expect(eventCSS.bottomDirection).toBe('column');
    expect(eventCSS.title).toBe(width===1440?30:24);
    expect(eventCSS.imageRatio).toBe('392 / 280');
  }
});

test('Header, content and footer align on matching horizontal rails',async({page})=>{
  for(const width of [1440,1024,768,440,390]){
    await page.setViewportSize({width,height:900});
    await page.goto('/');
    const bounds=await page.evaluate(()=>{
      const rect=selector=>{
        const el=document.querySelector(selector);
        const box=el.getBoundingClientRect();
        return {left:box.left,right:box.right};
      };
      return {content:rect('.figma-sauna .figma-inner'),nav:rect('.figma-header .bar'),footer:rect('.lo-footer-inner')};
    });
    for(const edge of ['left','right']){
      expect(Math.abs(bounds.nav[edge]-bounds.content[edge])).toBeLessThanOrEqual(1);
      expect(Math.abs(bounds.footer[edge]-bounds.content[edge])).toBeLessThanOrEqual(1);
    }
  }
});

test('Card typography is readable, restrained and keeps sauna CTA usable', async ({page})=>{
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:844});await page.goto('/');
    const results=await page.evaluate(()=>{
      const sample=s=>{const el=document.querySelector(s),cs=getComputedStyle(el);return{size:parseFloat(cs.fontSize),line:parseFloat(cs.lineHeight)}};
      return {
        saunaHeading:sample('.figma-sauna-options h3'),
        saunaBody:sample('.figma-sauna-options p'),
        activityBody:sample('.figma-offer--activities p'),
        eventBody:sample('.figma-event-info p')
      };
    });
    expect(results.saunaHeading.size).toBeGreaterThanOrEqual(24);
    expect(results.saunaHeading.size).toBeLessThanOrEqual(30);
    for(const key of ['saunaBody','activityBody','eventBody']){
      expect(results[key].size).toBeGreaterThanOrEqual(16);
      expect(results[key].line).toBeGreaterThanOrEqual(24);
    }
    const booking=page.getByRole('link',{name:'Boka bastu'});
    await expect(booking).toBeVisible();
  }
});

test('Short nav, natural hero artwork and more compact sauna and package cards',async({page})=>{
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:900});
    await page.goto('/');
    const metrics=await page.evaluate(()=>{
      const val=(sel,fn)=>fn(document.querySelector(sel));
      return{
        navHeight:val('.figma-header .bar',el=>el.getBoundingClientRect().height),
        hero:val('.figma-hero-art',el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,naturalWidth:el.naturalWidth,naturalHeight:el.naturalHeight,fit:getComputedStyle(el).objectFit})),
        sauna:val('.figma-sauna-options article',el=>({height:el.getBoundingClientRect().height,linkHeight:el.querySelector('a').getBoundingClientRect().height})),
        packageGrid:val('.figma-package-grid',el=>el.getBoundingClientRect().width)
      };
    });
    expect(metrics.navHeight).toBeLessThanOrEqual(width<650?65:94);
    expect(metrics.navHeight).toBeGreaterThanOrEqual(width<650?63:92);
    expect(metrics.hero.fit).toBe('contain');
    expect(metrics.hero.height/metrics.hero.width).toBeCloseTo(520/1440,2);
    expect(metrics.sauna.linkHeight).toBeGreaterThanOrEqual(44);
    if(width===1440){
      expect(metrics.packageGrid).toBeLessThanOrEqual(1041);
      expect(metrics.sauna.height).toBeLessThanOrEqual(210);
    }
    await expect(page.getByText('Fler paket kommer senare')).toBeVisible();
  }
});

test('Event section follows approved sage-card layout',async({page})=>{
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:900});
    await page.goto('/');
    const section=page.locator('.figma-events');
    await expect(section).toHaveCSS('background-color','rgb(229, 239, 233)');
    await expect(section.locator('h2')).toHaveCSS('color','rgb(37, 70, 62)');
    const card=section.locator('.figma-event-card').first();
    await expect(card).toHaveCSS('background-color','rgb(255, 255, 255)');
    const measured=await card.evaluate(el=>{
      const img=el.querySelector('img');
      const c=el.getBoundingClientRect(),i=img.getBoundingClientRect();
      return {inset:i.left-c.left,radius:getComputedStyle(img).borderTopLeftRadius};
    });
    expect(measured.inset).toBeGreaterThanOrEqual(17);
    expect(measured.radius).toBe('18px');
    await expect(section.getByText('Visa alla event',{exact:true})).toBeVisible();
  }
});

test('Camping and Activities cards have 16px padding on all sides',async({page})=>{
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900});await page.goto('/');
  for(const card of await page.locator('.figma-lodging .figma-offer').all()){
   const padding=await card.evaluate(el=>{const style=getComputedStyle(el);return [style.paddingTop,style.paddingRight,style.paddingBottom,style.paddingLeft]});
   expect(padding).toEqual(['16px','16px','16px','16px']);
  }
 }
});

test('Booking landing displays four distinct responsive illustrated categories with working routes',async({page})=>{
  const expected=[
    ['/boka/bastu','Bastuträdgården'],
    ['/boka/naturcamping','Naturcamping'],
    ['/boka/upplevelsepaket','Upplevelsepaket'],
    ['/boka/hela-loimos','Hela Loimos']
  ];
  for(const width of [1440,768,390]){
    await page.setViewportSize({width,height:900});
    await page.goto('/boka');
    await expect(page.getByRole('heading',{name:'Välj din upplevelse'})).toBeVisible();
    const cards=page.locator('.lo-category-card');
    await expect(cards).toHaveCount(4);
    for(const [href,title] of expected){
      const card=cards.filter({has:page.getByRole('heading',{name:title,exact:true})});
      await expect(card).toBeVisible();
      await expect(card.locator('img[alt]')).toBeVisible();
      await expect(card.locator('.lo-category-action')).toHaveAttribute('href',href);
    }
    const columns=await page.locator('.lo-category-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(columns).toBe(width>900?2:1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
  }
  await page.getByRole('link',{name:/Boka bastu – Bastuträdgården/}).click();
  await expect(page).toHaveURL(/\/boka\/bastu$/);
  await expect(page.getByRole('heading',{level:1,name:/Boka bastu/})).toBeVisible();
});

test('Main navigation Boka leads to booking landing and return link leads home',async({page})=>{
  await page.goto('/');
  await page.getByRole('navigation',{name:'Huvudmeny'}).getByRole('link',{name:'Boka'}).click();
  await expect(page).toHaveURL(/\/boka$/);
  await expect(page.getByRole('link',{name:'Till startsidan',exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Till startsidan',exact:true}).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading',{name:/Nära naturen/})).toBeVisible();
});

test('Homepage hero, header and footer booking links open the booking landing',async({page})=>{
 await page.goto('/');
 const links=[page.locator('.figma-hero').getByRole('link',{name:'Boka bastu'}),page.getByRole('navigation',{name:'Huvudmeny'}).getByRole('link',{name:'Boka',exact:true}),page.getByRole('navigation',{name:'Sidfot'}).getByRole('link',{name:'Bokning'})];
 for(const link of links){
  await expect(link).toHaveAttribute('href','/boka');
 }
 await links[0].click();
 await expect(page).toHaveURL(/\/boka$/);
 await expect(page.getByRole('heading',{name:'Välj din upplevelse'})).toBeVisible();
});

test('Booking selection reuses booking-page shell and compact two-column cards',async({page})=>{
  for(const width of [1440,768,390]){
    await page.setViewportSize({width,height:900});
    await page.goto('/boka');
    await expect(page.locator('main.loimos-booking.lo-booking-landing')).toBeVisible();
    await expect(page.getByRole('link',{name:'Loimos – tillbaka till startsidan'})).toBeVisible();
    await expect(page.locator('.figma-header')).toHaveCount(0);
    const card=page.locator('.lo-category-card').first();
    const geometry=await card.evaluate(el=>{
      const style=getComputedStyle(el), image=el.querySelector('img');
      return {borderRadius:style.borderTopLeftRadius,
        background:style.backgroundColor,
        padding:style.paddingLeft,
        imageFit:getComputedStyle(image).objectFit,
        width:el.getBoundingClientRect().width};
    });
    expect(geometry.borderRadius).toBe(width<=540?'13px':'16px');
    expect(geometry.padding).toBe(width<=540?'12px':'16px');
    expect(geometry.width).toBeGreaterThan(280);
    expect(geometry.imageFit).toBe('cover');
  }
});

test('Booking selection cards use the chosen shared border color',async({page})=>{
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:900});
    await page.goto('/boka');
    const expected=await page.locator('body').evaluate(el=>getComputedStyle(el).getPropertyValue('--line').trim());
    expect(expected).toBe('#92a499');
    for(const card of await page.locator('.lo-category-card').all()){
      const color=await card.evaluate(el=>getComputedStyle(el).borderTopColor);
      expect(color).toBe('rgb(146, 164, 153)');
    }
  }
});
test('Step one of each booking category has a matching back button to booking selection',async({page})=>{
  for(const route of ['/boka/bastu','/boka/naturcamping','/boka/upplevelsepaket','/boka/hela-loimos']){
    await page.goto(route);
    const back=page.locator('.lo-book-actions').getByRole('link',{name:'Tillbaka'});
    await expect(back).toBeVisible();
    await expect(back).toHaveClass(/lo-outline/);
    await expect(back).toHaveAttribute('href','/boka');
    await back.click();
    await expect(page).toHaveURL(/\/boka$/);
    await expect(page.getByRole('heading',{name:'Välj din upplevelse'})).toBeVisible();
  }
});

test('Homepage browser title is exactly Loimos', async ({page})=>{
 await page.goto('/');
 await expect(page).toHaveTitle('Loimos');
});

test('Discover section arrows use accessible SVG icons rather than emoji glyphs',async({page})=>{
 await page.goto('/');
 const labels=page.locator('.figma-discover .figma-quick-text');
 await expect(labels).toHaveCount(3);
 for(const label of await labels.all()){
  await expect(label.locator('svg[aria-hidden="true"]')).toHaveCount(1);
  expect((await label.textContent()).includes('↗')).toBe(false);
 }
 await expect(page.locator('.figma-discover .figma-quick-text[href]')).toHaveCount(2);
});

test('Hero illustration blends into the section and discovery images are round',async({page})=>{
  for(const width of [1440,768,390]){
    await page.setViewportSize({width,height:900});
    await page.goto('/');
    await expect(page.locator('.figma-hero')).toHaveCSS('background-color','rgb(228, 239, 233)');
    const heroArt=page.locator('.figma-hero-art');
    await expect(heroArt).toHaveCSS('object-fit','contain');
    const icons=page.locator('.figma-discover .figma-quick img.figma-art');
    await expect(icons).toHaveCount(3);
    for(const icon of await icons.all()){
      await expect(icon).toHaveCSS('border-radius','50%');
      const geometry=await icon.evaluate(img=>({width:img.getBoundingClientRect().width,height:img.getBoundingClientRect().height}));
      expect(Math.abs(geometry.width-geometry.height)).toBeLessThan(1);
    }
  }
});
