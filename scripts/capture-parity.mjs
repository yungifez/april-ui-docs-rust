import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
const reference = process.env.REFERENCE_URL || 'http://127.0.0.1:8790';
const target = process.env.TARGET_URL || 'http://127.0.0.1:8788';
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['button','card','calendar','sidebar'];
const output = process.env.PARITY_OUTPUT || 'test-results/parity';
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch();
const summary=[];
try {
    for (const width of [1440,390]) {
        for (const theme of ['light','dark']) {
            for (const [label,base,version] of [['reference',reference,process.env.REFERENCE_VERSION || '1.x'],['rust',target,process.env.TARGET_VERSION || '0.1.0']]) {
                const context = await browser.newContext({viewport:{width,height:width===390?844:1000},deviceScaleFactor:2});
                await context.addInitScript(theme => localStorage.setItem('theme',theme), theme);
                const page = await context.newPage();
                for (const name of names) {
                    const response=await page.goto(`${base}/docs/${version}/components/${name}`,{waitUntil:'domcontentloaded'});
                    if (response.status()!==200) throw new Error(`${label}/${name}: HTTP ${response.status()}`);
                    await page.waitForFunction(() => window.Alpine?.version);
                    await page.evaluate(() => document.fonts.ready);
                    await page.waitForTimeout(250);
                    const metrics=await page.evaluate(() => {
                        const box=selector => {const element=document.querySelector(selector);if(!element)return null; const rect=element.getBoundingClientRect(),style=getComputedStyle(element);return {x:rect.x,y:rect.y,width:rect.width,height:rect.height,font:style.fontFamily,fontSize:style.fontSize,lineHeight:style.lineHeight};};
                        return {header:box('body > header'),title:box('.docs-layout h1'),preview:box('.component-preview'),theme:getComputedStyle(document.documentElement).getPropertyValue('--background'),overflow:document.documentElement.scrollWidth>innerWidth};
                    });
                    summary.push({label,name,width,theme,metrics});
                    await page.screenshot({path:`${output}/${label}-${name}-${width}-${theme}.png`});
                }
                await context.close();
            }
        }
    }
} finally {await browser.close();}
await fs.writeFile(`${output}/metrics.json`,JSON.stringify(summary,null,2)+'\n');
console.log(`Captured ${summary.length} real browser renders in ${output}.`);
