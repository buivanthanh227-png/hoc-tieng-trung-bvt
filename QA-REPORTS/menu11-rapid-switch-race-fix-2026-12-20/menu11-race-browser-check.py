"""Deterministic browser regression checks for Menu 1.1 rapid character switching.

The script drives the real index.html in Chromium and intercepts stroke-data
requests to create reproducible delays and failures. Run it against a local
static server:

    python3 QA-REPORTS/menu11-rapid-switch-race-fix-2026-12-20/menu11-race-browser-check.py \
        --base http://127.0.0.1:8765/index.html --out /tmp/menu11-after.json
"""

import argparse
import asyncio
import json
import re
from urllib.parse import unquote

from playwright.async_api import async_playwright

CHROMIUM = '/usr/bin/chromium'
EXPECTED_STROKES = {
    '丁': 2,
    '青': 8,
    '县': 7,
    '縣': 16,
    '吃': 6,
    '喫': 12,
    '鹟': 15,
    '鶲': 21,
    '牂': 10,
    '𠈌': 8,
}
COUNT_RE = re.compile(r'Tổng số nét:\s*(\d+)')


def codepoint_from_url(url):
    path = unquote(url)
    if 'stroke-data' not in path and 'hanzi-writer-data' not in path:
        return None
    match = re.search(r'/([0-9A-Fa-f]{4,6})\.json$', path)
    return match.group(1).upper() if match else None


def strokes_in(text):
    match = COUNT_RE.search(text or '')
    return int(match.group(1)) if match else None


async def open_page(browser, base, delays=None, failures=None):
    delays = delays or {}
    failures = failures or {}
    context = await browser.new_context(service_workers='block', viewport={'width': 900, 'height': 900})
    page = await context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append('pageerror: ' + str(error)))
    page.on(
        'console',
        lambda message: errors.append('console.error: ' + message.text)
        if message.type == 'error' and not message.text.startswith('Failed to load resource:')
        else None,
    )
    await page.add_init_script(
        """window.__unhandled = [];
        window.addEventListener('unhandledrejection', event => {
            const reason = event.reason;
            window.__unhandled.push(String(reason && reason.message ? reason.message : reason));
        });"""
    )

    async def handler(route):
        codepoint = codepoint_from_url(route.request.url)
        delay = delays.get(codepoint, 0) if codepoint else 0
        if delay:
            await asyncio.sleep(delay / 1000)
        if codepoint and codepoint in failures:
            await route.fulfill(status=failures[codepoint], content_type='application/json', body='{}')
            return
        await route.continue_()

    await page.route('**/*.json', handler)
    await page.goto(base, wait_until='domcontentloaded')
    await page.wait_for_function('window.dictionary && window.dictionary.length > 1000', timeout=120000)
    await page.evaluate(
        """() => {
            window.__strokeMutations = [];
            const el = document.getElementById('stroke-count');
            new MutationObserver(() => window.__strokeMutations.push({
                t: performance.now(),
                text: el.textContent
            })).observe(el, { childList: true, characterData: true, subtree: true });
            window.__raceMark = 0;
        }"""
    )
    return context, page, errors


async def open_char(page, char, wait_ms=0):
    await page.evaluate(
        """(ch) => {
            const row = window.dictionary.find(r =>
                (r[0] && [...r[0]].includes(ch)) || (r[1] && [...r[1]].includes(ch)));
            if (!row) throw new Error('no dictionary row for ' + ch);
            window.openStrokeModal(row, ch);
        }""",
        char,
    )
    if wait_ms:
        await page.wait_for_timeout(wait_ms)


async def open_word(page, word):
    await page.evaluate(
        """(word) => {
            const row = window.dictionary.find(r => r[0] === word);
            if (!row) throw new Error('no dictionary row for ' + word);
            window.openStrokeModal(row);
        }""",
        word,
    )


async def click_picker(page, char):
    await page.click('#stroke-char-picker button[data-char="%s"]' % char)


async def mark(page):
    await page.evaluate('window.__raceMark = performance.now()')


async def read_state(page):
    return await page.evaluate(
        """() => ({
            active: activeStrokeChar,
            writerChar: strokeModelWriter ? strokeModelWriter._char : null,
            writerSymbol: (strokeModelWriter && strokeModelWriter._character)
                ? strokeModelWriter._character.symbol : null,
            countText: document.getElementById('stroke-count').textContent,
            feedback: document.getElementById('stroke-feedback').textContent,
            startDisabled: document.getElementById('stroke-start-quiz').disabled,
            replayDisabled: document.getElementById('stroke-replay').disabled,
            pickerActive: [...document.querySelectorAll('#stroke-char-picker button')]
                .filter(b => b.classList.contains('active')).map(b => b.dataset.char),
            canvases: document.querySelectorAll('#stroke-model canvas').length,
            watcherWriterIsCurrent: (() => {
                const entry = strokeSizeWatchers.get('stroke-model');
                return !!entry && entry.writer === strokeModelWriter;
            })(),
            mutationsAfterMark: window.__strokeMutations.filter(m => m.t >= window.__raceMark),
            mutationCount: window.__strokeMutations.length,
            unhandled: window.__unhandled || []
        })"""
    )


def stale_count_mutations(state, expected_count):
    stale = []
    for mutation in state['mutationsAfterMark']:
        value = strokes_in(mutation['text'])
        if value is not None and value != expected_count:
            stale.append(mutation)
    return stale


def scenario_result(name, checks, state, errors):
    failed = [label for label, ok in checks if not ok]
    return {
        'scenario': name,
        'status': 'PASS' if not failed and not errors else 'FAIL',
        'failedChecks': failed,
        'checks': [{'check': label, 'ok': ok} for label, ok in checks],
        'pageErrors': errors,
        'state': state,
    }


async def scenario_1(browser, base):
    context, page, errors = await open_page(browser, base, delays={'4E01': 1600})
    try:
        await open_word(page, '丁青县')
        await page.wait_for_timeout(150)
        await mark(page)
        await click_picker(page, '縣')
        await page.wait_for_timeout(2600)
        state = await read_state(page)
        stale = stale_count_mutations(state, 16)
        checks = [
            ('active char is 縣', state['active'] == '縣'),
            ('active writer belongs to 縣', state['writerChar'] == '縣' and state['writerSymbol'] == '縣'),
            ('stroke count is 16', strokes_in(state['countText']) == 16),
            ('picker highlights 縣', state['pickerActive'] == ['縣']),
            ('single canvas in stage', state['canvases'] == 1),
            ('no stale stroke-count write after selection', not stale),
            ('no JavaScript error', not errors),
            ('no unhandled promise rejection', not state.get('unhandled')),
        ]
        return scenario_result('Test 1 - delayed old request (丁 1600ms, switch to 縣)', checks, state, errors)
    finally:
        await context.close()


async def scenario_2(browser, base):
    context, page, errors = await open_page(
        browser, base, delays={'4E01': 1400, '9752': 1000, '53BF': 600, '7E23': 200}
    )
    try:
        await open_word(page, '丁青县')
        await page.wait_for_timeout(120)
        for char in ('青', '县', '縣'):
            await click_picker(page, char)
            await page.wait_for_timeout(60)
        await mark(page)
        await click_picker(page, '丁')
        await page.wait_for_timeout(2600)
        state = await read_state(page)
        stale = stale_count_mutations(state, 2)
        checks = [
            ('active char is final 丁', state['active'] == '丁'),
            ('active writer belongs to final 丁', state['writerChar'] == '丁' and state['writerSymbol'] == '丁'),
            ('stroke count is 2', strokes_in(state['countText']) == 2),
            ('single canvas in stage', state['canvases'] == 1),
            ('no stale stroke-count write after final selection', not stale),
            ('no JavaScript error', not errors),
            ('no unhandled promise rejection', not state.get('unhandled')),
        ]
        return scenario_result('Test 2 - rapid chain 丁→青→县→縣→丁 with varied delays', checks, state, errors)
    finally:
        await context.close()


async def scenario_3(browser, base):
    context, page, errors = await open_page(browser, base, delays={'4E01': 800}, failures={'4E01': 404})
    try:
        await open_word(page, '丁青县')
        await page.wait_for_timeout(100)
        await mark(page)
        await click_picker(page, '縣')
        await page.wait_for_timeout(3000)
        state = await read_state(page)
        stale = stale_count_mutations(state, 16)
        stale_error = [m for m in state['mutationsAfterMark'] if 'Chưa có dữ liệu nét' in m['text']]
        checks = [
            ('active char is 縣', state['active'] == '縣'),
            ('active writer belongs to 縣', state['writerChar'] == '縣'),
            ('stroke count is 16', strokes_in(state['countText']) == 16),
            ('old 404 did not replace count with an error', not stale_error),
            ('old 404 did not disable practice button', state['startDisabled'] is False),
            ('old 404 did not disable replay button', state['replayDisabled'] is False),
            ('no stale stroke-count write after selection', not stale),
            ('no JavaScript error', not errors),
            ('no unhandled promise rejection', not state.get('unhandled')),
        ]
        return scenario_result('Test 3 - old request fails with 404 after switching to 縣', checks, state, errors)
    finally:
        await context.close()


async def scenario_4(browser, base):
    context, page, errors = await open_page(
        browser, base, delays={'4E01': 800, '9752': 500, '53BF': 400, '7E23': 300}
    )
    try:
        await open_word(page, '丁青县')
        await page.wait_for_timeout(80)
        for char in ('青', '县', '縣', '青', '县', '丁'):
            await click_picker(page, char)
            await page.wait_for_timeout(60)
        await mark(page)
        await click_picker(page, '縣')
        await page.wait_for_timeout(1800)
        state = await read_state(page)
        stale = stale_count_mutations(state, 16)
        checks = [
            ('active char is final 縣', state['active'] == '縣'),
            ('active writer belongs to final 縣', state['writerChar'] == '縣' and state['writerSymbol'] == '縣'),
            ('stroke count is 16', strokes_in(state['countText']) == 16),
            ('single canvas in stage (no duplicate writer canvas)', state['canvases'] == 1),
            ('size watcher tracks the current writer only', state['watcherWriterIsCurrent'] is True),
            ('no stale stroke-count write after final selection', not stale),
            ('no JavaScript error', not errors),
            ('no unhandled promise rejection', not state.get('unhandled')),
        ]
        return scenario_result('Test 4 - repeated rapid switching including cached characters', checks, state, errors)
    finally:
        await context.close()


async def scenario_5(browser, base):
    context, page, errors = await open_page(browser, base, delays={'4E01': 700, '7E23': 300}, failures={'4E12': 404})
    try:
        await open_word(page, '丁青县')
        await page.wait_for_timeout(80)
        await click_picker(page, '縣')
        await page.wait_for_timeout(80)
        await mark(page)
        await open_char(page, '丒')
        await page.wait_for_timeout(1800)
        state = await read_state(page)
        late_counts = [m for m in state['mutationsAfterMark'] if strokes_in(m['text']) is not None]
        checks = [
            ('active char is 丒', state['active'] == '丒'),
            ('writer belongs to 丒', state['writerChar'] == '丒'),
            ('missing-data message shown', 'Chưa có dữ liệu nét cho chữ này.' in state['countText']),
            ('no previous character stroke count remains', not late_counts),
            ('practice button locked', state['startDisabled'] is True),
            ('replay button locked', state['replayDisabled'] is True),
            ('feedback points to Bishun fallback', 'Bishun.net' in state['feedback']),
            ('no JavaScript error', not errors),
            ('no unhandled promise rejection', not state.get('unhandled')),
        ]
        return scenario_result('Test 5 - character without data (丒) after rapid switching', checks, state, errors)
    finally:
        await context.close()


async def scenario_6(browser, base):
    context, page, errors = await open_page(browser, base)
    checks = []
    observed = {}
    try:
        for char, expected in EXPECTED_STROKES.items():
            await open_char(page, char)
            try:
                await page.wait_for_function(
                    """(expected) => {
                        const match = document.getElementById('stroke-count').textContent.match(/Tổng số nét:\\s*(\\d+)/);
                        return match && Number(match[1]) === expected;
                    }""",
                    arg=expected,
                    timeout=15000,
                )
            except Exception:
                pass
            state = await read_state(page)
            observed[char] = {
                'expected': expected,
                'actual': strokes_in(state['countText']),
                'writerChar': state['writerChar'],
                'canvases': state['canvases'],
            }
            checks.append((char + ' stroke count is ' + str(expected), strokes_in(state['countText']) == expected))
            checks.append((char + ' active writer matches', state['writerChar'] == char))
            checks.append((char + ' single canvas', state['canvases'] == 1))
        checks.append(('no JavaScript error', not errors))
        unhandled = await page.evaluate('window.__unhandled || []')
        checks.append(('no unhandled promise rejection', not unhandled))
        result = scenario_result(
            'Test 6 - normal stroke counts for 10 characters',
            checks,
            {'observed': observed, 'unhandled': unhandled},
            errors,
        )
        return result
    finally:
        await context.close()


SCENARIOS = [scenario_1, scenario_2, scenario_3, scenario_4, scenario_5, scenario_6]


async def run(base):
    results = []
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(executable_path=CHROMIUM, headless=True, args=['--no-sandbox'])
        try:
            for scenario in SCENARIOS:
                try:
                    results.append(await scenario(browser, base))
                except Exception as error:  # keep the remaining scenarios running
                    results.append(
                        {
                            'scenario': scenario.__name__,
                            'status': 'FAIL',
                            'failedChecks': ['scenario crashed: ' + str(error)],
                            'checks': [],
                            'pageErrors': [],
                            'state': {},
                        }
                    )
        finally:
            await browser.close()
    return results


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--base', required=True)
    parser.add_argument('--out', required=True)
    args = parser.parse_args()
    results = asyncio.run(run(args.base))
    summary = {
        'base': args.base,
        'expectedStrokes': EXPECTED_STROKES,
        'passed': sum(1 for r in results if r['status'] == 'PASS'),
        'failed': sum(1 for r in results if r['status'] != 'PASS'),
        'results': results,
    }
    with open(args.out, 'w', encoding='utf-8') as handle:
        json.dump(summary, handle, ensure_ascii=False, indent=2)
    for result in results:
        print(result['status'], result['scenario'])
        for failed in result['failedChecks']:
            print('   FAILED:', failed)
    print('TOTAL', summary['passed'], 'PASS /', summary['failed'], 'FAIL')


if __name__ == '__main__':
    main()
