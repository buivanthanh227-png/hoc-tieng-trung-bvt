#!/usr/bin/env python3
"""Browser QA for Menu 18 across mobile, tablet and desktop viewports.

Run after serving the repository at http://127.0.0.1:12000:
    python3 qa-tests/menu18-browser-qa.py
Requires Playwright and Chromium (executable path can be overridden with CHROMIUM_PATH).
"""
import os
import sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BVT_BASE_URL', 'http://127.0.0.1:12000/index.html')
CHROMIUM = os.environ.get('CHROMIUM_PATH', '/usr/bin/chromium')
VIEWPORTS = [(390, 844), (768, 1024), (1366, 768), (1920, 1080)]
CHECKS = []


def check(name, condition, detail=''):
    CHECKS.append((name, bool(condition), detail))


def open_lesson(page, level, lesson=None):
    page.evaluate("document.querySelector('#main-tabs .tab[data-tab=\"hsk-course\"]').click()")
    page.evaluate("(l)=>document.querySelector('#course-levels [data-level=\"'+l+'\"]').click()", str(level))
    page.wait_for_selector('#course-lessons [data-open-lesson]', timeout=60000)
    selector = '#course-lessons [data-open-lesson="%s"]' % lesson if lesson is not None else '#course-lessons [data-open-lesson]'
    page.evaluate("(s)=>document.querySelector(s).click()", selector)
    page.wait_for_selector('#course-lesson .course-head', timeout=60000)
    page.wait_for_timeout(150)


def back_to_levels(page):
    page.evaluate("document.querySelector('#course-lesson [data-back]').click()")
    page.wait_for_selector('#course-lessons [data-open-lesson]', timeout=30000)


def run_viewport(browser, width, height):
    page = browser.new_page(viewport={'width': width, 'height': height})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(BASE, wait_until='domcontentloaded')
    page.wait_for_timeout(1000)
    page.evaluate("document.querySelector('#main-tabs .tab[data-tab=\"hsk-course\"]').click()")
    check('%sx%s no horizontal overflow on level picker' % (width, height),
          page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'))
    expected = {'1': 'HSK 1', '3': 'HSK 3', '5': 'HSK 5', '6': 'HSK 6', '7': 'C1', '8': 'C2', '9': 'C3'}
    for level, label in expected.items():
        open_lesson(page, level)
        head = page.locator('#course-lesson .course-head').inner_text()
        check('%sx%s level %s header shows %s' % (width, height, level, label), label in head, head[:80])
        check('%sx%s level %s no horizontal overflow' % (width, height, level),
              page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'))
        back_to_levels(page)
    # C1 middle and last lessons, C3 last lesson
    for level, lesson, label in [(7, 8, 'C1'), (7, 15, 'C1'), (9, 45, 'C3')]:
        open_lesson(page, level, lesson)
        head = page.locator('#course-lesson .course-head').inner_text()
        check('%sx%s %s lesson %s opens' % (width, height, label, lesson), label in head, head[:80])
        back_to_levels(page)
    # Touch targets on HSK 3
    open_lesson(page, 3)
    sizes = page.evaluate("""() => [...document.querySelectorAll('#course-lesson .course-word')].slice(0, 3).map(row =>
        [...row.querySelectorAll('button[data-speak],button[data-write-word]')].map(button => {
            const rect = button.getBoundingClientRect(); return [Math.round(rect.width), Math.round(rect.height)];
        }))""")
    check('%sx%s HSK 3 speak/write targets are at least 44x44' % (width, height),
          all(w >= 44 and h >= 44 for row in sizes for w, h in row), str(sizes))
    # AI launcher must not cover the course panel on mobile/tablet
    if width <= 1024:
        launcher_display = page.evaluate("""() => {
            const host = document.getElementById('bvt-ai-tutor-host');
            const wrap = host && host.shadowRoot && host.shadowRoot.querySelector('.launcher-wrap');
            return wrap ? getComputedStyle(wrap).display : 'missing';
        }""")
        check('%sx%s AI launcher is hidden while a lesson is open' % (width, height), launcher_display == 'none', launcher_display)
    # Quiz feedback colors
    for level in (3, 8):
        open_lesson(page, level)
        colors = page.evaluate("""() => {
            const question = document.querySelector('#course-lesson [data-question]');
            const buttons = [...question.querySelectorAll('[data-answer]')];
            const result = {};
            buttons.forEach((button, index) => {
                button.click();
                const style = getComputedStyle(button);
                result[index] = { cls: button.className, bg: style.backgroundColor, border: style.borderColor,
                                  text: question.querySelector('p').textContent.slice(0, 12) };
            });
            return result;
        }""")
        right = [value for value in colors.values() if value['cls'] == 'right']
        wrong = [value for value in colors.values() if value['cls'] == 'wrong']
        check('%sx%s HSK %s quiz has green correct and red wrong feedback' % (width, height, level),
              right and wrong and '22, 163, 74' in right[0]['border'] and '220, 38, 38' in wrong[0]['border'], str(colors))
        check('%sx%s HSK %s quiz feedback keeps text states' % (width, height, level),
              any('Chính xác' in value['text'] for value in right) and any('Chưa đúng' in value['text'] for value in wrong))
        back_to_levels(page)
    # Recall: partial input stays typing, correct turns green, wrong waits for blur
    open_lesson(page, 5)
    recall = page.evaluate("""() => {
        const input = document.querySelector('#course-lesson [data-recall]');
        const result = {};
        input.value = '讨论';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        result.partial = input.className;
        input.value = '讨论《人工智能与责任》时，首先要界定算法偏差可能使部分使用者受到不公平对待，再核对相关证据。'.replace(/[《》]/g, '');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        result.correct = input.className;
        input.value = '错误答案';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        result.wrongBeforeBlur = input.className;
        input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
        result.wrongAfterBlur = input.className;
        return result;
    }""")
    check('%sx%s recall does not mark partial input wrong' % (width, height), recall['partial'] == 'typing', str(recall))
    check('%sx%s recall accepts correct punctuation-free Hanzi' % (width, height), recall['correct'] == 'correct', str(recall))
    check('%sx%s recall marks wrong only after blur' % (width, height),
          recall['wrongBeforeBlur'] == 'typing' and recall['wrongAfterBlur'] == 'wrong', str(recall))
    # Listening transcript is hidden by default and toggles
    hidden_before = page.evaluate("document.querySelector('#course-lesson .course-transcript').hidden")
    page.evaluate("document.querySelector('#course-lesson [data-course-toggle-transcript]').click()")
    visible_after = page.evaluate("!document.querySelector('#course-lesson .course-transcript').hidden")
    check('%sx%s listening transcript is hidden by default and can be opened' % (width, height),
          hidden_before and visible_after, str((hidden_before, visible_after)))
    # Speech button keeps its visible label
    label_before = page.evaluate("document.querySelector('#course-lesson [data-course-play-all]').textContent")
    page.evaluate("document.querySelector('#course-lesson [data-course-play-all]').click()")
    page.wait_for_timeout(100)
    label_after = page.evaluate("document.querySelector('#course-lesson [data-course-play-all]').textContent")
    check('%sx%s speech button keeps its label after playback starts' % (width, height),
          label_before.strip() == label_after.strip(), '%r -> %r' % (label_before, label_after))
    # Writing modal opens with a real character and can be closed
    page.evaluate("document.querySelector('#course-lesson [data-write-word]').click()")
    page.wait_for_selector('#stroke-modal:not([hidden])', timeout=15000)
    modal_title = page.locator('#stroke-word-title').inner_text()
    check('%sx%s writing modal opens with a character' % (width, height), bool(modal_title.strip()), modal_title)
    page.evaluate("document.querySelector('#stroke-modal [data-close-stroke]').click()")
    check('%sx%s writing modal closes' % (width, height), page.evaluate("document.querySelector('#stroke-modal').hidden"))
    check('%sx%s no page errors' % (width, height), not errors, '; '.join(errors[:3]))
    page.close()


def main():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=CHROMIUM, headless=True, args=['--no-sandbox'])
        for width, height in VIEWPORTS:
            run_viewport(browser, width, height)
        browser.close()
    failures = [item for item in CHECKS if not item[1]]
    for name, ok, detail in CHECKS:
        print(('PASS' if ok else 'FAIL') + ' ' + name + ((' :: ' + detail) if detail and not ok else ''))
    print('\n%d checks, %d passed, %d failed' % (len(CHECKS), len(CHECKS) - len(failures), len(failures)))
    sys.exit(1 if failures else 0)


if __name__ == '__main__':
    main()
