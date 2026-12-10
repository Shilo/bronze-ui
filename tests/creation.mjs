// Radio tiles, section index links, changed dots and the creation recipes (recap value, disclosure, priced tile line,
// stepper, frame strip, description field), without base.css.
import { chromium, webkit } from '@playwright/test';
import assert from 'node:assert/strict';

const base = process.env.BRONZE_BASE_URL || 'http://127.0.0.1:5204/bronze-ui/';
const engines = process.argv.includes('--webkit') ? [webkit] : process.argv.includes('--chromium') ? [chromium] : [chromium, webkit];
const after = (l, prop) => l.evaluate((e, p) => getComputedStyle(e, '::after')[p], prop);

for (const engine of engines) {
  const browser = await engine.launch();
  try {
    for (const theme of ['dark', 'light']) {
      const page = await browser.newPage({ viewport: { width: 900, height: 800 } });
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.goto(base + 'contract.html');
      await page.evaluate(t => document.documentElement.dataset.theme = t, theme);
      const role = name => page.evaluate(n => { const p = document.createElement('i'); p.style.color = `var(--bu-${n})`; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; }, name);
      const [accent, text, muted, success, rim] = await Promise.all(['accent', 'text', 'muted', 'success', 'rim'].map(role));
      const style = (l, ...props) => l.evaluate((e, ps) => { const s = getComputedStyle(e); return ps.map(p => s[p]); }, props);

      // Radio tiles select on aria-checked exactly like aria-pressed tiles.
      const radios = page.getByTestId('radio-tile-contract');
      const radioA = radios.getByRole('radio', { name: 'Radio A' }), radioB = radios.getByRole('radio', { name: 'Radio B' });
      const pressed = page.getByTestId('tile-contract').getByRole('button', { name: 'Selected tile' });
      assert.deepEqual(await style(radioA, 'color', 'borderTopColor', 'backgroundColor'), await style(pressed, 'color', 'borderTopColor', 'backgroundColor'), 'a checked radio tile matches a pressed tile');
      assert.notEqual((await style(radioB, 'borderTopColor'))[0], accent);
      await radioB.click(); assert.equal(await radioB.getAttribute('aria-checked'), 'true');
      await radioB.hover(); assert.equal((await style(radioB, 'borderTopColor'))[0], accent, 'hover keeps the checked accent border');
      await page.mouse.move(0, 0);
      assert.deepEqual(await style(page.getByRole('radio', { name: 'Radio dim' }), 'borderTopStyle', 'color', 'borderTopColor'), ['dashed', accent, accent], 'a checked dim tile keeps its accent but stays dashed');
      assert.deepEqual(await style(page.getByRole('radio', { name: 'Radio action' }), 'color', 'borderTopColor'), [accent, accent], 'tile-like actions select on aria-checked');
      // Only radios: a checked checkbox tile or menu radio row keeps the host's own look.
      const others = await page.evaluate(() => {
        const add = html => { const d = document.createElement('div'); d.innerHTML = html; document.body.append(d); return d.firstElementChild; };
        const box = add('<button class="bu-tile" role="checkbox" aria-checked="true" data-selected>Box</button>');
        const row = add('<button class="bu-action" data-variant="row" role="menuitemradio" aria-checked="true">Row</button>');
        const plainRow = add('<button class="bu-action" data-variant="row">Plain</button>');
        const out = [getComputedStyle(box).borderTopColor, getComputedStyle(row).backgroundColor, getComputedStyle(plainRow).backgroundColor, getComputedStyle(row).color];
        for (const e of [box, row, plainRow]) e.parentElement.remove();
        return out;
      });
      assert.notEqual(others[0], accent, 'a checked checkbox tile is not drawn as selected');
      assert.equal(others[1], others[2], 'a checked menu radio row gets no selected fill');
      assert.notEqual(others[3], accent, 'a checked menu radio action keeps its text color');

      // Section index: links look like tabs, aria-current marks the current one, no link underline, visible focus.
      const index = page.getByRole('navigation', { name: 'Sections' });
      const link = n => index.getByRole('link', { name: n, exact: true });
      assert.equal(await link('Describe').getAttribute('aria-current'), 'location');
      const cur = await link('Describe').evaluate(e => { const s = getComputedStyle(e), l = getComputedStyle(e.querySelector('.bu-tab-label')); return [s.color, Number(s.fontWeight), s.textDecorationLine, l.borderBottomColor]; });
      assert.deepEqual(cur, [accent, 600, 'none', accent]);
      const rest = await link('Timing').evaluate(e => { const s = getComputedStyle(e), l = getComputedStyle(e.querySelector('.bu-tab-label')); return [s.color, Number(s.fontWeight), s.textDecorationLine, l.borderBottomColor]; });
      assert.deepEqual(rest.slice(0, 3), [text, 400, 'none']); assert.notEqual(rest[3], accent);
      await link('Timing').click(); assert.equal(await link('Timing').getAttribute('aria-current'), 'location'); assert.equal(await link('Describe').getAttribute('aria-current'), null);
      assert.equal(await link('Describe').evaluate(e => { e.setAttribute('aria-current', 'false'); const w = getComputedStyle(e).fontWeight; e.removeAttribute('aria-current'); return w; }), '400', 'aria-current=false is not current');
      await link('Describe').evaluate(e => e.blur());
      await page.keyboard.press('Tab'); await link('Describe').focus();
      assert.deepEqual(await style(link('Describe'), 'outlineStyle', 'outlineColor'), ['solid', accent], 'index links keep the theme focus ring');

      // Changed dot: 6px accent circle after the label on index links, filled tabs, unlabeled tabs and .bu-tabs.
      const dot = async l => [await after(l, 'width'), await after(l, 'height'), await after(l, 'backgroundColor'), await after(l, 'borderTopLeftRadius')];
      assert.deepEqual(await dot(link('Game view').locator('.bu-tab-label')), ['6px', '6px', accent, '50%']);
      assert.equal(await after(link('Describe').locator('.bu-tab-label'), 'content'), 'none', 'unchanged sections have no dot');
      const horizontal = page.getByRole('tablist', { name: 'Horizontal contract tabs' });
      assert.deepEqual(await dot(horizontal.getByRole('tab', { name: 'Three' })), ['6px', '6px', accent, '50%']);
      const classic = page.getByTestId('classic-tabs');
      assert.deepEqual(await dot(classic.getByRole('tab', { name: 'Edited', exact: true })), ['6px', '6px', accent, '50%']);
      assert.equal(await after(classic.getByRole('tab', { name: 'Unedited' }), 'content'), 'none', 'data-changed=false shows no dot');
      const gap = await link('Game view').locator('.bu-tab-label').evaluate(e => { const t = e.querySelector('.bu-tab-text').getBoundingClientRect(), l = e.getBoundingClientRect(); return Math.round(l.right - t.right); });
      assert.equal(gap, 10, 'the dot sits 4px after the label text');

      // Recap value: text color, dotted muted underline, accent on hover, press runs the host action.
      const value = page.getByRole('button', { name: '8 directions' });
      const v = await style(value, 'color', 'textDecorationLine', 'textDecorationStyle', 'textDecorationColor', 'backgroundColor');
      assert.deepEqual(v, [text, 'underline', 'dotted', muted, 'rgba(0, 0, 0, 0)']);
      await value.hover(); await page.waitForTimeout(250);
      assert.deepEqual(await style(value, 'color', 'backgroundColor'), [accent, 'rgba(0, 0, 0, 0)'], 'hover turns the value accent without a fill');
      await value.click(); assert.equal(await page.getByTestId('creation-jumps').innerText(), '1');
      await page.mouse.move(0, 0);
      assert.equal(await value.evaluate(e => getComputedStyle(e, '::before').content), 'none', 'fine pointers add no hit area');

      // Disclosure row: weight 600 title, one-line ellipsized muted summary, chevron turns over when expanded.
      const row = page.getByRole('button', { name: /^Advanced/ });
      assert.equal(Number((await style(row.locator('.bu-disclosure-title'), 'fontWeight'))[0]), 600);
      assert.deepEqual(await style(row.locator('.bu-disclosure-summary'), 'color', 'whiteSpace', 'textOverflow'), [muted, 'nowrap', 'ellipsis']);
      assert.equal((await style(row.locator('svg'), 'transform'))[0], 'none');
      await row.click(); assert.equal(await row.getAttribute('aria-expanded'), 'true'); await page.waitForTimeout(250);
      assert.match((await style(row.locator('svg'), 'transform'))[0], /^matrix\(-1, /, 'expanded chevron is rotated 180deg');
      assert.notEqual((await style(row, 'backgroundColor'))[0], 'rgba(0, 0, 0, 0)', 'hover tints the row like a quiet action');
      await page.mouse.move(0, 0);

      // Priced tile line: muted, tabular, accent when checked, success tone for a free price.
      const models = page.getByRole('radiogroup', { name: 'Model' });
      const note = n => models.getByRole('radio', { name: new RegExp('^' + n) }).locator('.bu-tile-note');
      assert.deepEqual(await style(note('Standard'), 'color', 'fontVariantNumeric'), [accent, 'tabular-nums']);
      assert.equal((await style(note('Pro'), 'color'))[0], muted);
      assert.equal((await style(note('Copy'), 'color'))[0], success);
      await models.getByRole('radio', { name: /^Copy/ }).click();
      assert.equal((await style(note('Copy'), 'color'))[0], accent, 'checked tile note is accent');

      // Stepper: one joined group, disabled end at the limit, centered tabular number.
      const stepper = page.getByRole('group', { name: 'Frames' });
      const minus = stepper.getByRole('button', { name: 'Fewer frames' }), plus = stepper.getByRole('button', { name: 'More frames' });
      assert.equal(await minus.isDisabled(), true);
      const seams = await stepper.evaluate(e => { const [a, b, c] = [...e.children].map(x => x.getBoundingClientRect()); return [b.left - a.right, c.left - b.right]; });
      assert.deepEqual(seams, [-1, -1], 'segments share one seam');
      assert.deepEqual(await style(minus, 'borderTopLeftRadius', 'borderTopRightRadius'), ['8px', '0px']);
      assert.deepEqual(await style(plus, 'borderTopLeftRadius', 'borderTopRightRadius'), ['0px', '8px']);
      assert.deepEqual(await style(stepper.locator('input'), 'textAlign', 'fontVariantNumeric'), ['center', 'tabular-nums']);
      await plus.click(); assert.equal(await minus.isDisabled(), false);

      // Frame strip: tile border, checked accent border and selected fill, pixelated art, horizontal scroll with edge fade.
      const strip = page.getByRole('radiogroup', { name: 'Start frame' });
      const frame = n => strip.getByRole('radio', { name: 'Frame ' + n, exact: true });
      const selected = await role('selected');
      assert.deepEqual(await style(frame(3), 'borderTopColor', 'backgroundColor'), [accent, selected]);
      assert.equal((await style(frame(1), 'borderTopColor'))[0], rim);
      assert.match((await style(frame(1).locator('img'), 'imageRendering'))[0], /pixelated|crisp-edges/);
      assert.equal((await style(strip, 'overflowX'))[0], 'auto');
      assert.ok(await strip.evaluate(e => e.scrollWidth > e.clientWidth), 'the sample strip overflows');
      assert.notEqual(await strip.evaluate(e => getComputedStyle(e).maskImage || getComputedStyle(e).webkitMaskImage), 'none');
      await frame(5).click(); assert.equal(await frame(5).getAttribute('aria-checked'), 'true');

      // Description field: the frame carries border and focus ring, the textarea none; the footer is muted and small.
      const field = page.getByTestId('creation-contract').locator('.bu-input-frame'), area = page.getByRole('textbox', { name: 'Description' });
      assert.equal((await style(field, 'borderTopColor'))[0], await role('border'));
      assert.deepEqual(await style(area, 'borderTopStyle', 'backgroundColor'), ['none', 'rgba(0, 0, 0, 0)']);
      await area.focus();
      assert.deepEqual(await style(field, 'outlineStyle', 'outlineColor'), ['solid', accent]);
      assert.equal((await style(area, 'outlineStyle'))[0], 'none');
      assert.deepEqual(await style(field.locator('.bu-input-foot'), 'color', 'fontSize'), [muted, '14px']);
      await page.keyboard.press('Tab');
      assert.equal((await style(field, 'outlineStyle'))[0], 'none', 'a focused footer action does not ring the whole field');

      assert.deepEqual(errors, []);
      await page.close();
    }

    // Touch: recap values get a 44px hit area without changing the line.
    if (engine === chromium) {
      const touch = await browser.newPage({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true });
      await touch.goto(base + 'contract.html');
      const value = touch.getByRole('button', { name: '8 directions' });
      const hit = await value.evaluate(e => [getComputedStyle(e, '::before').height, e.getBoundingClientRect().height]);
      assert.equal(hit[0], '44px'); assert.ok(hit[1] < 30, `the value keeps its text height (${hit[1]})`);
      await value.scrollIntoViewIfNeeded(); const box = await value.boundingBox();
      await touch.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2 - 18);
      assert.equal(await touch.getByTestId('creation-jumps').innerText(), '1', 'a tap above the text still presses the value');
      await touch.close();
    }

    // Forced colors keeps selection and the changed dot visible.
    if (engine === chromium) {
      const page = await browser.newPage();
      await page.emulateMedia({ forcedColors: 'active' });
      await page.goto(base + 'contract.html');
      assert.equal(await page.getByTestId('radio-tile-contract').getByRole('radio', { name: 'Radio A' }).evaluate(e => getComputedStyle(e).outlineStyle), 'solid');
      assert.equal(await page.getByRole('radio', { name: 'Frame 3', exact: true }).evaluate(e => getComputedStyle(e).outlineStyle), 'solid');
      assert.equal(await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Describe', exact: true }).evaluate(e => getComputedStyle(e).outlineStyle), 'solid');
      const dotColor = await after(page.getByRole('link', { name: 'Game view', exact: true }).locator('.bu-tab-label'), 'backgroundColor');
      const canvas = await page.evaluate(() => { const p = document.createElement('i'); p.style.cssText = 'forced-color-adjust:none;color:Canvas'; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; });
      assert.notEqual(dotColor, canvas, 'the dot is not painted in the background color');
      await page.close();
    }
    console.log(engine.name() + ': radio tiles, section index, changed dots, recap value, disclosure, priced tiles, stepper, frame strip and description field contract passed');
  } finally { await browser.close(); }
}
