import {chromium,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
const base=process.env.BRONZE_BASE_URL||'http://127.0.0.1:5204/bronze-ui/';
for(const engine of (process.argv.includes("--webkit")?[webkit]:process.argv.includes("--chromium")?[chromium]:[chromium,webkit])){const browser=await engine.launch();try{const page=await browser.newPage();await page.goto(base+'contract.html');const group=page.getByRole('radiogroup',{name:'Unselected choices'});await group.getByRole('radio',{name:'One'}).focus();assert.equal(await group.getByRole('radio',{name:'One'}).getAttribute('tabindex'),'0');await page.keyboard.press('ArrowRight');assert.equal(await group.getByRole('radio',{name:'One'}).getAttribute('aria-checked'),'true');await page.keyboard.press('ArrowRight');assert.equal(await group.getByRole('radio',{name:'Two'}).getAttribute('aria-checked'),'true');await page.getByRole('button',{name:'Form help'}).click();await page.keyboard.press('Escape');assert.equal(await page.getByTestId('hidden-contract').isVisible(),false);assert.ok(await page.getByLabel('Unrelated host file').evaluate(e=>e.getBoundingClientRect().width<500));assert.equal(await page.getByRole('button',{name:'Open dialog'}).evaluate(e=>getComputedStyle(e).color),'rgb(242, 238, 230)');const owner=page.getByRole('button',{name:'Open dialog'});await owner.click();await page.getByRole('dialog').getByRole('button',{name:'Close'}).click();assert.equal(await page.getByLabel('Form submissions').innerText(),'0');assert.ok(await owner.evaluate(e=>e===document.activeElement));assert.equal(await page.getByLabel('Host artwork').evaluate(e=>e.getBoundingClientRect().width),64);console.log(engine.name()+': form safety, empty/unselected radio and host style contract passed');}finally{await browser.close();}}


// Appearance recipes are consumed without base.css: the host keeps geometry.
const engines = process.argv.includes('--webkit') ? [webkit] : process.argv.includes('--chromium') ? [chromium] : [chromium, webkit];
for (const engine of engines) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(base + 'contract.html');
    const segments = page.getByRole('radiogroup', { name: 'Base clothing' });
    const defaultChoice = segments.getByRole('radio', { name: 'Underwear' });
    const otherChoice = segments.getByRole('radio', { name: 'Nothing worn' });
    const checked = () => segments.locator('input:checked').evaluateAll(inputs => inputs.map(input => input.value));
    assert.deepEqual(await checked(), ['underwear']);
    await defaultChoice.focus();
    await page.keyboard.press('ArrowRight');
    assert.deepEqual(await checked(), ['none']);
    assert.ok(await otherChoice.evaluate(input => input === document.activeElement));
    assert.equal(await otherChoice.evaluate(input => getComputedStyle(input.nextElementSibling).outlineWidth), '2px');
    await otherChoice.click();
    assert.deepEqual(await checked(), ['none']);
    await defaultChoice.click();
    assert.deepEqual(await checked(), ['underwear']);
    for (const theme of ['dark', 'light']) {
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme; }, theme);
      assert.ok(await segments.evaluate(group => {
        const [first, second] = group.querySelectorAll('label');
        const firstBox = first.getBoundingClientRect(), secondBox = second.getBoundingClientRect();
        const [selected, unselected] = group.querySelectorAll('.bu-segment-face');
        return Math.abs(firstBox.width - secondBox.width) < 1 && firstBox.width >= 48 &&
          firstBox.height === 48 && secondBox.height === 48 &&
          firstBox.left >= 0 && secondBox.right <= innerWidth &&
          [...group.querySelectorAll('.bu-segment-face > span')].every(label => {
            const range = document.createRange();
            range.selectNodeContents(label);
            return range.getClientRects().length === 1;
          }) &&
          selected.scrollWidth <= selected.clientWidth && unselected.scrollWidth <= unselected.clientWidth &&
          getComputedStyle(selected).backgroundColor !== getComputedStyle(unselected).backgroundColor &&
          getComputedStyle(selected.querySelector('svg')).visibility === 'visible' &&
          getComputedStyle(unselected.querySelector('svg')).visibility === 'hidden';
      }), `${theme} segments fit and remain distinguishable`);
      const paint = choice => choice.evaluate(input => {
        const { backgroundImage, backgroundColor } = getComputedStyle(input.nextElementSibling);
        return { press: backgroundImage !== 'none', fill: backgroundColor };
      });
      await page.mouse.move(0, 0);
      const rest = await paint(defaultChoice);
      assert.equal(rest.press, false);
      await defaultChoice.hover();
      assert.deepEqual(await paint(defaultChoice), rest, `${theme} selected segment keeps its fill on hover`);
      for (const choice of [defaultChoice, otherChoice]) {
        await choice.hover();
        await page.mouse.down();
        assert.equal((await paint(choice)).press, true, `${theme} segment answers a press`);
        await page.mouse.move(0, 0);
        await page.mouse.up();
      }
      await segments.evaluate(group => group.querySelectorAll('input').forEach(input => { input.disabled = true; }));
      const idle = await paint(otherChoice);
      await otherChoice.hover({ force: true });
      await page.mouse.down();
      assert.deepEqual(await paint(otherChoice), idle, `${theme} disabled segment stays inert`);
      await page.mouse.up();
      await segments.evaluate(group => group.querySelectorAll('input').forEach(input => { input.disabled = false; }));
      assert.deepEqual(await checked(), ['underwear']);
    }
    assert.equal(await page.getByLabel('Form submissions').innerText(), '0');
    console.log(engine.name() + ': segmented selection, focus, and narrow light/dark appearance passed');
  } finally {
    await browser.close();
  }
}
for (const engine of engines) {
  const browser = await engine.launch();
  try {
    for (const width of [900, 320]) for (const theme of ['dark', 'light']) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      const errors = []; page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + 'contract.html');
      await page.evaluate(theme => document.documentElement.dataset.theme = theme, theme);
      // Paint before reading native field styles: unpainted WebKit selects can report provisional styles (dev server).
      await page.screenshot();
      const separator = page.getByTestId('separator-contract');
      assert.deepEqual(await separator.evaluate(el => { const s = getComputedStyle(el); return [s.borderTopWidth, s.borderTopStyle, s.marginTop, s.marginBottom, el.getBoundingClientRect().height]; }), ['1px', 'solid', '0px', '0px', 1]);
      assert.equal(await separator.evaluate(el => { const probe = document.createElement('i'); probe.style.color = 'var(--bu-line)'; document.body.append(probe); const expected = getComputedStyle(probe).color; probe.remove(); return getComputedStyle(el).borderTopColor === expected; }), true, 'Divider follows the active theme line role');
      const roles = await page.evaluate(() => {
        const result = {};
        for (const role of ['text', 'accent', 'on-accent', 'field', 'surface']) {
          const probe = document.createElement('i'); probe.style.color = `var(--bu-${role})`; document.body.append(probe);
          result[role] = getComputedStyle(probe).color; probe.remove();
        }
        return result;
      });
      const style = locator => locator.evaluate(el => {
        const s = getComputedStyle(el), b = el.getBoundingClientRect();
        return { color: s.color, background: s.backgroundColor, border: s.borderTopWidth, borderColor: s.borderTopColor, opacity: Number(s.opacity), width: b.width, height: b.height, font: s.fontSize, outline: s.outlineStyle, outlineWidth: s.outlineWidth };
      });
      const activeGroup = page.getByRole('region', { name: 'Active action contract' });
      for (const variant of ['quiet', 'outline', 'primary']) {
        const action = activeGroup.getByRole('button', { name: 'Active ' + variant });
        await page.mouse.move(0, 0);
        const initial = await style(action);
        const inherited = await action.evaluate(el => getComputedStyle(el.parentElement).color);
        for (const value of [null, 'false', 'unsupported', '', 'true']) {
          await action.evaluate((el, value) => value === null ? el.removeAttribute('data-active') : el.setAttribute('data-active', value), value);
          const current = await style(action);
          const active = value === '' || value === 'true';
          assert.equal(current.color, variant === 'primary' ? roles['on-accent'] : active ? roles.accent : variant === 'quiet' ? inherited : roles.text);
          assert.equal(current.width, initial.width); assert.equal(current.height, initial.height);
          assert.equal(current.background, initial.background); assert.equal(current.border, initial.border);
        }
        await action.hover();
        assert.equal((await style(action)).color, variant === 'primary' ? roles['on-accent'] : roles.accent);
        for (const disabled of ['disabled', 'aria-disabled']) {
          await page.mouse.move(0, 0);
          await action.evaluate((el, attr) => el.setAttribute(attr, 'true'), disabled);
          const resting = await style(action);
          await action.hover({ force: true });
          const hovered = await style(action);
          if (variant === 'primary') {
            assert.equal(resting.opacity, 1);
            assert.notEqual(resting.background, initial.background, 'Disabled primary loses its active fill');
          } else assert.ok(resting.opacity < 1);
          assert.equal(hovered.background, resting.background);
          assert.equal(hovered.color, resting.color);
          await action.evaluate((el, attr) => el.removeAttribute(attr), disabled);
        }
      }
      if (width === 900) {
        await page.evaluate(() => {
          const sample = document.createElement('section');
          sample.setAttribute('aria-label', 'Selected controls');
          sample.innerHTML = `
            <button class="bu-btn" aria-pressed="true">Selected button</button>
            <button class="bu-btn" data-variant="quiet" aria-pressed="true">Selected quiet button</button>
            <button class="bu-row" aria-pressed="true">Selected row</button>
            <div class="bu-choice-group">
              <button class="bu-btn" role="radio" aria-checked="true">Selected choice</button>
              <button class="bu-action" data-variant="row" role="menuitemradio" aria-checked="true">Selected character</button>
            </div>`;
          document.body.prepend(sample);
        });
        const controls = page.getByRole('region', { name: 'Selected controls' });
        for (const control of await controls.locator('button').all()) {
          await page.mouse.move(899, 899);
          const rest = await style(control);
          await control.hover();
          const hover = await style(control);
          const label = await control.textContent();
          assert.equal(hover.background, rest.background, `${theme} ${label}: selected fill survives hover`);
          assert.equal(hover.borderColor, rest.borderColor, `${theme} ${label}: selected border survives hover`);
        }
        await controls.evaluate(el => el.remove());
      }
      if (engine === chromium) {
        await page.emulateMedia({ forcedColors: 'active' });
        const action = activeGroup.getByRole('button', { name: 'Active quiet' });
        await page.mouse.move(0, 0);
        await action.evaluate(el => el.blur());
        assert.equal((await style(action)).outlineWidth, '2px');
        const restingOffset = await action.evaluate(el => getComputedStyle(el).outlineOffset);
        await action.focus(); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab');
        assert.notEqual((await style(action)).outline, 'none');
        assert.equal(await action.evaluate(el => el.matches(':focus-visible')), true);
        assert.notEqual(await action.evaluate(el => getComputedStyle(el).outlineOffset), restingOffset);
        await action.evaluate(el => el.blur());
        for (const value of [null, 'false', 'unsupported']) {
          await action.evaluate((el, value) => value === null ? el.removeAttribute('data-active') : el.setAttribute('data-active', value), value);
          assert.equal((await style(action)).outline, 'none');
        }
        await page.emulateMedia({ forcedColors: 'none' });
      }
      for (const variant of ['primary', 'outline', 'tile', 'field', 'row', 'direction', 'tab']) {
        const row = page.getByTestId('variant-' + variant), normal = row.getByRole('button', { name: 'Normal ' + variant, exact: true }), pressed = row.getByRole('button', { name: 'Pressed ' + variant, exact: true }), disabled = row.getByRole('button', { name: 'Disabled ' + variant, exact: true });
        await page.mouse.move(0, 0);
        const [n, p, d] = await Promise.all([style(normal), style(pressed), style(disabled)]);
        for (const state of [n, p, d]) { assert.equal(state.width, 160); assert.equal(state.height, 34); assert.equal(state.font, '17px'); }
        if (variant === 'primary') assert.equal(d.opacity, 1);
        else assert.ok(d.opacity < 1);
        assert.equal(await disabled.isDisabled(), true);
        assert.equal(n.color, variant === 'primary' ? roles['on-accent'] : roles.text);
        assert.equal(p.color, variant === 'primary' ? roles['on-accent'] : roles.accent);
        if (['outline', 'tile', 'field'].includes(variant)) { assert.equal(n.border, '1px'); assert.notEqual(n.background, 'rgba(0, 0, 0, 0)'); assert.notEqual(n.background, p.background); }
        if (variant === 'direction' || variant === 'row') assert.notEqual(n.background, p.background);
        if (variant === 'tab') assert.equal(await pressed.evaluate(el => getComputedStyle(el).borderBottomStyle), 'solid');
        if (['direction', 'outline', 'tile', 'field', 'row'].includes(variant)) {
          await normal.hover();
          const ordinaryHover = await style(normal);
          assert.notEqual(ordinaryHover.background, n.background, `${theme} ${variant}: ordinary hover shows feedback`);
          await pressed.hover();
          const selectedHover = await style(pressed);
          assert.equal(selectedHover.color, p.color, `${theme} ${variant}: selected text survives hover`);
          assert.equal(selectedHover.background, p.background, `${theme} ${variant}: selected fill survives hover`);
          assert.equal(selectedHover.borderColor, p.borderColor, `${theme} ${variant}: selected border survives hover`);
          assert.notEqual(selectedHover.background, ordinaryHover.background, `${theme} ${variant}: selected and ordinary hover differ`);
        }
        await page.keyboard.press('Tab'); await normal.focus();
        const f = await style(normal); assert.equal(f.outline, 'solid'); assert.equal(f.outlineWidth, '2px'); assert.equal(f.height, 34);
      }
      for (const variant of ['outline', 'tile', 'field']) assert.equal((await style(page.getByRole('button', { name: 'Hostile ' + variant }))).color, roles.text, 'Filled action supplies its own foreground on a hostile host');
      const joined = page.getByTestId('joined-contract');
      const seam = await joined.locator('button').evaluateAll(es => es.map(e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, tl: s.borderTopLeftRadius, tr: s.borderTopRightRadius, bl: s.borderBottomLeftRadius, br: s.borderBottomRightRadius }; }));
      if (width > 380) { assert.equal(seam[1].left, seam[0].right - 1); assert.equal(seam[0].tr, '0px'); assert.equal(seam[1].tl, '0px'); }
      else { assert.equal(seam[1].top, seam[0].bottom - 1); assert.equal(seam[0].bl, '0px'); assert.equal(seam[1].tl, '0px'); }
      const single = page.getByTestId('singleton-contract').locator('button');
      assert.deepEqual(await single.evaluate(el => { const s = getComputedStyle(el); return [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomLeftRadius, s.borderBottomRightRadius]; }), ['8px', '8px', '8px', '8px']);
      const compactSelect = await style(page.getByLabel('Compact select')); assert.equal(compactSelect.width, 132); assert.equal(compactSelect.height, 32); assert.equal(compactSelect.font, '15px'); assert.equal(compactSelect.background, roles.field); assert.equal(compactSelect.color, roles.text);
      const swatch = await style(page.getByRole('button', { name: 'Flat host swatch' })); assert.equal(swatch.width, 28); assert.equal(swatch.height, 28); assert.equal(swatch.background, 'rgb(66, 141, 122)');
      await page.getByTestId('focus-contract').focus(); const focus = await style(page.getByTestId('focus-contract')); assert.equal(focus.outline, 'solid'); assert.equal(focus.outlineWidth, '2px');
      await page.getByRole('button', { name: 'Opaque review', exact: true }).click();
      const dialog = page.getByRole('dialog', { name: 'Opaque host dialog' });
      const panel = await style(dialog); assert.equal(panel.width, 260); assert.equal(panel.background, roles.surface); assert.equal(panel.color, roles.text);
      assert.equal(await dialog.evaluate(el => getComputedStyle(el).backdropFilter), 'none');
      await dialog.getByRole('button', { name: 'Close review' }).click(); assert.deepEqual(errors, []); await page.close();
    }
    console.log(engine.name() + ': four no-base appearance/theme/geometry cases passed');
  } finally { await browser.close(); }
}

for (const engine of engines) {
  const browser = await engine.launch();
  try {
    for (const deviceScaleFactor of [1,1.25,2]) {
      const page = await browser.newPage({ viewport:{width:390,height:844},deviceScaleFactor });
      await page.goto(base + "contract.html");
      for (const theme of ["dark","light"]) {
        await page.evaluate(theme => document.documentElement.dataset.theme = theme,theme);
        const rings = await page.getByTestId("ring-contract").locator(".bu-ring").evaluateAll(elements => elements.map(element => { const box = element.getBoundingClientRect(), arc = getComputedStyle(element.querySelector(".bu-ring-arc")), track = getComputedStyle(element.querySelector(".bu-ring-track")); return {width:box.width,height:box.height,stroke:parseFloat(arc.strokeWidth),fill:arc.fill,dash:arc.strokeDasharray,arc:arc.stroke,track:track.stroke,name:arc.animationName,duration:arc.animationDuration,still:getComputedStyle(element).animationName === "none" && track.animationName === "none"}; }));
        assert.equal(rings.length,16);
        for (const [index,ring] of rings.entries()) {
          const size = [12,16,20,28][Math.floor(index / 4)],kind = index % 4;
          assert.equal(ring.width,size); assert.equal(ring.height,size);
          assert.notEqual(ring.arc,ring.track); assert.notEqual(ring.arc,"none");
          assert.equal(ring.stroke,.75 + size / 16,"host svg rules leave the stroke alone"); assert.equal(ring.fill,"none");
          assert.ok(ring.still,"only the arc turns");
          assert.deepEqual(ring.dash.match(/[\d.]+/g)?.map(Number) ?? [],[[27,73],[0,100],[37,100],[]][kind]);
          assert.equal(ring.name,kind ? "none" : "bu-spin"); if (!kind) assert.equal(ring.duration,"1.2s");
        }
        assert.ok(await page.getByTestId("primary-ring").evaluate(button => getComputedStyle(button).color === getComputedStyle(button.querySelector(".bu-ring-arc")).stroke),"a ring on a primary button takes its text color");
      }
      await page.emulateMedia({reducedMotion:"reduce"});
      assert.equal(await page.getByTestId("ring-contract").locator("[data-spin] > .bu-ring-arc").first().evaluate(element => getComputedStyle(element).animationName),"none");
      await page.close();
    }
    console.log(engine.name() + ": vector rings keep a still track, progress and reduced motion at three pixel densities");
  } finally { await browser.close(); }
}

// Feedback shares semantic colors without requiring a title or a document reset.
for (const engine of engines) {
  const browser = await engine.launch();
  try {
    for (const theme of ['dark', 'light']) {
      const page = await browser.newPage({ viewport: { width: 320, height: 568 } });
      await page.goto(base + 'contract.html');
      await page.evaluate(theme => document.documentElement.dataset.theme = theme, theme);
      const notices = page.getByRole('region', { name: 'Notification contracts' });
      const toasts = notices.locator('.bu-toast');
      assert.equal(await toasts.count(), 3);
      assert.equal(await toasts.first().locator('strong').count(), 0, 'ordinary message needs no title');
      assert.equal(await toasts.nth(1).locator('strong').innerText(), 'Preview');
      for (const toast of await toasts.all()) {
        const style = await toast.evaluate(el => {
          const s = getComputedStyle(el), indicator = el.querySelector(':scope > svg, :scope > .bu-notice-indicator'), icon = getComputedStyle(indicator);
          const probe = document.createElement('i'); probe.style.color = 'var(--bu-' + el.dataset.tone + ')'; el.append(probe);
          const tone = getComputedStyle(probe).color; probe.remove();
          const canvas = document.createElement('canvas').getContext('2d'); canvas.fillStyle = s.backgroundColor; canvas.fillRect(0,0,1,1);
          return { edge: s.borderInlineStartColor, icon: icon.color, tone, alpha: canvas.getImageData(0,0,1,1).data[3], width: el.getBoundingClientRect().width, overflow: el.scrollWidth > el.clientWidth, iconWidth: indicator.getBoundingClientRect().width, iconHeight: indicator.getBoundingClientRect().height, iconCenter: (() => { const a = el.getBoundingClientRect(), b = indicator.getBoundingClientRect(); return Math.abs(a.top + a.height / 2 - b.top - b.height / 2); })() };
        });
        assert.equal(style.edge, style.tone); assert.equal(style.icon, style.tone);
        assert.equal(style.alpha, 255, 'feedback surface stays opaque over artwork');
        assert.ok(style.width <= 320); assert.equal(style.overflow, false);
        assert.ok(style.iconCenter <= 1, 'toast status icon is vertically centered');
        assert.equal(style.iconWidth, 20); assert.equal(style.iconHeight, 20);
      }
      for (const compact of await notices.locator('.contract-compact').all()) {
        const c = await compact.evaluate(el => {
          const s = getComputedStyle(el), icon = el.querySelector(':scope > svg'), i = icon.getBoundingClientRect(), box = el.getBoundingClientRect();
          const probe = document.createElement('i'); probe.style.color = 'var(--bu-' + ({ neutral: 'muted' }[el.dataset.tone] ?? el.dataset.tone) + ')'; el.append(probe);
          const tone = getComputedStyle(probe).color; probe.remove();
          const canvas = document.createElement('canvas').getContext('2d'); canvas.fillStyle = s.backgroundColor; canvas.fillRect(0,0,1,1);
          return { edge: s.borderInlineStartColor, edgeWidth: s.borderInlineStartWidth, icon: getComputedStyle(icon).color, tone, radius: s.borderTopRightRadius, padding: s.padding, size: s.fontSize, alpha: canvas.getImageData(0,0,1,1).data[3], iconSize: [i.width, i.height], iconTop: i.top - box.top };
        });
        assert.equal(c.edge, c.tone); assert.equal(c.icon, c.tone); assert.equal(c.edgeWidth, '3px');
        assert.equal(c.radius, '8px'); assert.equal(c.padding, '8px 12px'); assert.equal(c.size, '14px');
        assert.equal(c.alpha, 255, 'compact notice tint stays opaque');
        assert.deepEqual(c.iconSize, [16, 16]); assert.ok(Math.abs(c.iconTop - 8 - 2.5) <= 1, 'icon centers on the first line');
      }
      assert.equal(await toasts.nth(1).locator('strong').evaluate(el => getComputedStyle(el).fontWeight), '600', 'notice titles use the action weight');
      const activation = notices.getByRole('button', { name: /Preview Features and saved work may change/ });
      await activation.focus(); await page.keyboard.press('Enter');
      assert.equal(await page.getByTestId('notification-activations').innerText(), '1');
      await page.keyboard.press('Space');
      assert.equal(await page.getByTestId('notification-activations').innerText(), '2');
      const card = toasts.nth(1);
      await card.scrollIntoViewIfNeeded();
      const area = await card.boundingBox();
      assert.ok(area);
      await page.mouse.click(area.x + 7, area.y + 7);
      assert.equal(await page.getByTestId('notification-activations').innerText(), '3', 'padding activates the notification');
      assert.equal(await card.locator('button button').count(), 0, 'activation and close buttons are siblings');
      assert.equal(await toasts.first().locator(':scope > svg').count(), 1, 'default tone icon is preserved');
      assert.equal(await card.locator(':scope > svg').count(), 0, 'custom indicator replaces the tone icon');
      const indicator = card.locator('.bu-notice-indicator');
      assert.equal(await indicator.getAttribute('aria-hidden'), 'true');
      await indicator.scrollIntoViewIfNeeded();
      const indicatorBox = await indicator.boundingBox(); assert.ok(indicatorBox);
      const indicatorTarget = await page.evaluate(({x,y}) => document.elementFromPoint(x + 10,y + 10)?.className, indicatorBox);
      assert.equal(indicatorTarget, 'bu-action bu-notice-activate');
      await page.mouse.click(indicatorBox.x + 10, indicatorBox.y + 10);
      await page.waitForFunction(() => document.querySelector('[data-testid="notification-activations"]').textContent === '4');
      assert.equal(await page.getByTestId('notification-activations').innerText(), '4', 'indicator activates the notification');
      await activation.focus(); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab');
      assert.ok(await activation.evaluate(el => el === document.activeElement));
      assert.notEqual(await activation.evaluate(el => getComputedStyle(el).outlineStyle), 'none');
      const close = notices.getByRole('button', { name: 'Dismiss notification' });
      assert.ok(await close.evaluate(el => el.getBoundingClientRect().width >= 44 && el.getBoundingClientRect().height >= 44));
      await close.click(); assert.equal(await page.getByTestId('notification-dismissals').innerText(), '1');
      assert.equal(await page.getByTestId('notification-activations').innerText(), '4', 'close does not activate');
      assert.equal(await page.getByLabel('Form submissions').innerText(), '0', 'dismiss does not submit its host form');
      await page.close();
    }
    console.log(engine.name() + ': optional feedback title, semantic themes, opaque surface and form-safe dismissal passed');
  } finally { await browser.close(); }
}

// An accent popover takes the accent rim on its surface and pointer outline; a neutral one keeps the theme rim.
for (const engine of engines) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage();
    await page.goto(base + 'contract.html');
    for (const theme of ['dark', 'light']) {
      const colors = await page.evaluate(theme => {
        document.documentElement.dataset.theme = theme;
        const make = tone => {
          const anchor = document.createElement('div');
          anchor.className = 'bu-popover-anchor';
          anchor.dataset.side = 'top';
          if (tone) anchor.dataset.tone = tone;
          anchor.innerHTML = '<svg class="bu-popover-arrow" viewBox="0 0 12 12"><path d="M6 0 12 8 12 12H0V8Z"/><path d="M0 8 6 0 12 8"/></svg><div class="bu-popover bu-floating bu-popover-surface">Tip</div>';
          document.body.append(anchor);
          const surface = getComputedStyle(anchor.querySelector('.bu-popover-surface')).borderTopColor;
          const arrow = getComputedStyle(anchor.querySelector('.bu-popover-arrow path:last-child')).stroke;
          anchor.remove();
          return { surface, arrow };
        };
        const probe = document.createElement('i');
        probe.style.color = 'var(--bu-accent)';
        document.body.append(probe);
        const accent = getComputedStyle(probe).color;
        probe.remove();
        return { accent, toned: make('accent'), neutral: make() };
      }, theme);
      assert.equal(colors.toned.surface, colors.accent, theme + ': accent rim');
      assert.equal(colors.toned.arrow, colors.accent, theme + ': accent pointer outline');
      assert.notEqual(colors.neutral.surface, colors.accent, theme + ': neutral popover keeps its rim');
    }
    console.log(engine.name() + ': accent popover tone passed');
  } finally {
    await browser.close();
  }
}
