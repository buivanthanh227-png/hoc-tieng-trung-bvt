#!/usr/bin/env python3
"""Browser QA for Menu 18 across mobile, tablet and desktop viewports.

Run against a local server (default) or production:
    python3 qa-tests/menu18-browser-qa.py
    BVT_BASE_URL=https://buivanthanh227-png.github.io/hoc-tieng-trung-bvt/index.html \
        python3 qa-tests/menu18-browser-qa.py
Requires Playwright and Chromium. Override with BVT_BASE_URL and CHROMIUM_PATH.
"""
import os
import sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BVT_BASE_URL', 'http://127.0.0.1:12000/index.html')
CHROMIUM = os.environ.get('CHROMIUM_PATH', '/usr/bin/chromium')
VIEWPORTS = [(390, 844), (768, 1024), (1366, 768), (1920, 1080)]
CHECKS = []
NOTES = []
SECTION_NAMES = {
    1: 'Mục tiêu', 2: 'Từ vựng', 3: 'Phát âm', 4: 'Ngữ pháp', 5: 'Hội thoại',
    6: 'Nghe', 7: 'Đọc', 8: 'Ôn tập', 9: 'Quiz', 10: 'Audio',
    11: 'Viết luận', 12: 'Dịch', 13: 'Nói',
}


def check(name, condition, detail=''):
    CHECKS.append((name, bool(condition), detail))


def note(message):
    NOTES.append(message)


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
    launcher_on_picker = page.evaluate("""() => {
        const host = document.getElementById('bvt-ai-tutor-host');
        const wrap = host && host.shadowRoot && host.shadowRoot.querySelector('.launcher-wrap');
        const panel = document.querySelector('#panel-hsk-course');
        if (!wrap || !panel) return {display: 'missing'};
        const a = wrap.getBoundingClientRect(), b = panel.getBoundingClientRect();
        const overlaps = !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
        return {display: getComputedStyle(wrap).display, overlaps: overlaps};
    }""")
    if width <= 1024:
        check('%sx%s AI launcher is hidden on the level picker' % (width, height),
              launcher_on_picker['display'] == 'none', str(launcher_on_picker))
    else:
        check('%sx%s AI launcher does not overlap the level picker' % (width, height),
              launcher_on_picker['display'] == 'none' or not launcher_on_picker['overlaps'], str(launcher_on_picker))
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
    # Icon buttons are 36x36 on desktop and 34x34 on mobile by design; record the real sizes.
    open_lesson(page, 3)
    sizes = page.evaluate("""() => [...document.querySelectorAll('#course-lesson .course-word')].slice(0, 3).map(row =>
        [...row.querySelectorAll('button[data-speak],button[data-write-word]')].map(button => {
            const rect = button.getBoundingClientRect(); return [Math.round(rect.width), Math.round(rect.height)];
        }))""")
    flat_sizes = [pair for row in sizes for pair in row]
    check('%sx%s HSK 3 speak/write targets keep a square icon size' % (width, height),
          bool(flat_sizes) and all(w == h and 32 <= w <= 44 for w, h in flat_sizes), str(sizes))
    note('%sx%s speak/write target sizes: %s' % (width, height, sorted({tuple(pair) for pair in flat_sizes})))
    note('%sx%s speak/write targets below the 44x44 WCAG 2.5.8 target: %d/%d' % (
        width, height, sum(1 for w, h in flat_sizes if w < 44 or h < 44), len(flat_sizes)))
    # AI launcher must not cover an open lesson at any width
    launcher_display = page.evaluate("""() => {
        const host = document.getElementById('bvt-ai-tutor-host');
        const wrap = host && host.shadowRoot && host.shadowRoot.querySelector('.launcher-wrap');
        return wrap ? getComputedStyle(wrap).display : 'missing';
    }""")
    check('%sx%s AI launcher is hidden while a lesson is open' % (width, height), launcher_display == 'none', launcher_display)
    # Writing is per vocabulary word; the lesson-wide writing CTA was removed.
    check('%sx%s legacy lesson-wide writing CTA is gone' % (width, height),
          not page.evaluate("!!document.querySelector('#course-lesson [data-writing]')"))
    write_buttons = page.evaluate("""() => [...document.querySelectorAll('#course-lesson [data-write-word]')]
        .map(b => ({ word: b.dataset.writeWord, part: b.closest('[id^=course-part-]')?.id || '' }))""")
    check('%sx%s writing buttons belong to the vocabulary part' % (width, height),
          bool(write_buttons) and all(item['part'] == 'course-part-2' for item in write_buttons), str(write_buttons[:3]))
    lesson_head_before = page.locator('#course-lesson .course-head').inner_text()
    if write_buttons:
        first_word = write_buttons[0]['word']
        page.locator('#course-lesson [data-write-word]').first.click()
        page.wait_for_selector('#stroke-modal:not([hidden])', timeout=10000)
        page.wait_for_timeout(300)
        picker = page.evaluate("[...document.querySelectorAll('#stroke-char-picker .stroke-char-button')].map(b => b.dataset.char)")
        check('%sx%s writing modal lists the clicked word characters' % (width, height),
              sorted(picker) == sorted(set(first_word)), '%s vs %s' % (picker, sorted(set(first_word))))
        check('%sx%s writing modal titles the clicked word' % (width, height),
              page.locator('#stroke-word-title').inner_text().strip() == first_word, first_word)
        page.evaluate("document.querySelector('#stroke-modal [data-close-stroke]').click()")
        page.wait_for_timeout(200)
        check('%sx%s closing the writing modal keeps the lesson open' % (width, height),
              page.evaluate("document.querySelector('#stroke-modal').hidden") and
              page.locator('#course-lesson .course-head').inner_text() == lesson_head_before)
    else:
        for label in ('lists the clicked word characters', 'titles the clicked word', 'closing the writing modal keeps the lesson open'):
            check('%sx%s writing modal %s' % (width, height, label), False, 'no [data-write-word] button in lesson')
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
                const feedback = question.querySelector('.course-answer-feedback');
                result[index] = { cls: button.className, bg: style.backgroundColor, border: style.borderColor,
                                  feedback: feedback ? feedback.textContent.trim() : '',
                                  feedbackCls: feedback ? feedback.className : '' };
            });
            return result;
        }""")
        right = [value for value in colors.values() if value['cls'] == 'right']
        wrong = [value for value in colors.values() if value['cls'] == 'wrong']
        check('%sx%s HSK %s quiz has green correct and red wrong feedback' % (width, height, level),
              right and wrong and '22, 163, 74' in right[0]['border'] and '220, 38, 38' in wrong[0]['border'], str(colors))
        check('%sx%s HSK %s quiz feedback keeps text states' % (width, height, level),
              any(value['feedbackCls'] == 'course-answer-feedback correct' and value['feedback'].startswith('Chính xác')
                  for value in right) and
              any(value['feedbackCls'] == 'course-answer-feedback wrong' and value['feedback'].startswith('Sai')
                  for value in wrong), str(colors))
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
    check('%sx%s recall exposes an explicit check action' % (width, height),
          page.evaluate("!!document.querySelector('#course-lesson [data-check-recall]')"))
    graded_wrong = page.evaluate("""() => {
        const input = document.querySelector('#course-lesson [data-recall]');
        input.value = '错误答案';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('#course-lesson [data-check-recall]').click();
        return { cls: input.className, result: document.querySelector('#course-result').textContent };
    }""")
    check('%sx%s recall check grades a wrong answer on demand' % (width, height),
          graded_wrong['cls'] == 'wrong' and 'đã chấm' in graded_wrong['result'], str(graded_wrong))
    correct_answer = '讨论《人工智能与责任》时，首先要界定算法偏差可能使部分使用者受到不公平对待，再核对相关证据。'.replace('《', '').replace('》', '')
    graded_correct = page.evaluate("""(answer) => {
        const input = document.querySelector('#course-lesson [data-recall]');
        input.value = answer;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('#course-lesson [data-check-recall]').click();
        return { cls: input.className, result: document.querySelector('#course-result').textContent };
    }""", correct_answer)
    check('%sx%s recall check accepts the correct answer on demand' % (width, height),
          graded_correct['cls'] == 'correct', str(graded_correct))
    # Part navigation mirrors the lesson sections rendered for the current level.
    nav_items = page.evaluate("""() => [...document.querySelectorAll('#course-lesson .course-part-nav [data-jump-part]')]
        .map(b => ({ part: Number(b.dataset.jumpPart), label: b.textContent.trim(), pressed: b.getAttribute('aria-pressed'),
                     aria: b.getAttribute('aria-label'), exists: !!document.getElementById('course-part-' + b.dataset.jumpPart) }))""")
    part_ids = page.evaluate("[...document.querySelectorAll('#course-lesson [id^=course-part-]')].map(n => Number(n.id.replace('course-part-', '')))")
    nav_labels = [item['label'] for item in nav_items]
    check('%sx%s part navigation lists every lesson section in order' % (width, height),
          nav_labels == [SECTION_NAMES[part] for part in part_ids if part in SECTION_NAMES], str(nav_labels))
    check('%sx%s part navigation targets an existing lesson part' % (width, height),
          bool(nav_items) and all(item['exists'] for item in nav_items), str(nav_items))
    check('%sx%s part navigation has no lesson-wide writing section' % (width, height),
          'Luyện viết' not in nav_labels, str(nav_labels))
    check('%sx%s part navigation starts on the first lesson section' % (width, height),
          nav_items and nav_items[0]['pressed'] == 'true' and 'Mở phần' in (nav_items[0]['aria'] or ''), str(nav_items[:1]))
    initial_top = page.evaluate("Math.round(document.querySelector('#course-part-5').getBoundingClientRect().top)")
    page.evaluate("document.querySelector('#course-lesson .course-part-nav [data-jump-part=\"5\"]').click()")
    page.wait_for_timeout(1500)
    nav_state = page.evaluate("""() => {
        const button = document.querySelector('#course-lesson .course-part-nav [data-jump-part="5"]');
        const part = document.querySelector('#course-part-5');
        return { pressed: button.getAttribute('aria-pressed'), top: Math.round(part.getBoundingClientRect().top) };
    }""")
    check('%sx%s part navigation scrolls to the chosen part' % (width, height),
          nav_state['pressed'] == 'true' and nav_state['top'] < initial_top - 200, '%s initial=%s' % (nav_state, initial_top))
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
    # HSK 7-9 lessons add Viết luận, Dịch and Nói to the same navigation.
    back_to_levels(page)
    open_lesson(page, 7)
    c_level_nav = page.evaluate("""() => ({
        labels: [...document.querySelectorAll('#course-lesson .course-part-nav [data-jump-part]')].map(b => b.textContent.trim()),
        parts: [...document.querySelectorAll('#course-lesson [id^=course-part-]')].map(n => Number(n.id.replace('course-part-', '')))
    })""")
    check('%sx%s HSK 7-9 part navigation covers all thirteen lesson sections' % (width, height),
          c_level_nav['labels'] == [SECTION_NAMES[part] for part in c_level_nav['parts'] if part in SECTION_NAMES]
          and len(c_level_nav['labels']) == 13, str(c_level_nav['labels']))
    check('%sx%s no page errors' % (width, height), not errors, '; '.join(errors[:3]))
    page.close()


def run_loading_retry_reload(browser):
    context = browser.new_context(viewport={'width': 390, 'height': 844}, service_workers='block')
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(BASE, wait_until='domcontentloaded')
    page.wait_for_timeout(800)

    page.evaluate("document.querySelector('#main-tabs .tab[data-tab=\"hsk-course\"]').click()")
    loading_list = page.evaluate("""() => {
        document.querySelector('#course-levels [data-level="3"]').click();
        const button = document.querySelector('#course-lessons [data-back-levels]');
        return {hasBack: !!button, text: button ? button.textContent : ''};
    }""")
    check('390x844 loading level list keeps a back button', loading_list['hasBack'], str(loading_list))
    page.wait_for_selector('#course-lessons [data-open-lesson]', timeout=60000)

    page.route('**/hsk4-course-lessons.json*', lambda route: route.abort())
    page.evaluate("document.querySelector('#course-levels [data-level=\"4\"]').click()")
    page.wait_for_selector('#course-lessons [role=alert]', timeout=30000)
    check('390x844 level error shows retry and back',
          page.evaluate("[...document.querySelectorAll('#course-lessons [data-retry-level],#course-lessons [data-back-levels]')].length >= 2"))
    page.unroute('**/hsk4-course-lessons.json*')
    page.evaluate("document.querySelector('#course-lessons [data-retry-level]').click()")
    page.wait_for_selector('#course-lessons [data-open-lesson]', timeout=60000)
    check('390x844 retry recovers the level list',
          page.evaluate("!!document.querySelector('#course-lessons [data-open-lesson]')"))

    page.evaluate("localStorage.setItem('bvt-menu18-last-position-v1', JSON.stringify({level:'6',lesson:1,open:true}))")
    page.reload(wait_until='domcontentloaded')
    page.wait_for_timeout(150)
    page.evaluate("document.querySelector('#main-tabs .tab[data-tab=\"hsk-course\"]').click()")
    page.wait_for_selector('#course-levels [data-level]', timeout=30000)
    check('390x844 reload returns to the HSK level picker',
          page.evaluate("!document.querySelector('#course-levels').hidden && document.querySelector('#course-lesson').hidden"))
    page.evaluate("document.querySelector('#course-levels [data-level=\"6\"]').click()")
    page.wait_for_selector('#course-lessons [data-open-lesson]', timeout=60000)
    loading_back = page.evaluate("""() => {
        window.BVT_HSK_COURSE.openLesson(2);
        const lesson = document.querySelector('#course-lesson');
        const button = lesson.querySelector('.course-loading [data-back]');
        return {hidden: lesson.hidden, hasBack: !!button, text: button ? button.textContent : ''};
    }""")
    check('390x844 lesson loading keeps a back button',
          not loading_back['hidden'] and loading_back['hasBack'], str(loading_back))
    check('390x844 no page errors in loading/retry checks', not errors, '; '.join(errors[:3]))
    context.close()


def run_offline_check(browser):
    context = browser.new_context(viewport={'width': 390, 'height': 844})
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(BASE, wait_until='domcontentloaded')
    page.evaluate("navigator.serviceWorker.ready.then(() => true)")
    page.wait_for_timeout(1500)
    check('390x844 HSK 1-6 required data is precached',
          page.evaluate("caches.match('./data/hsk1-course-lessons.json?v=hsk1-course-20261220-remediation-a').then(r => !!r)"))
    hsk79_cached = False
    for _ in range(20):
        hsk79_cached = page.evaluate("caches.match('./data/hsk7-9-course-lessons.json?v=hsk7-9-course-20261220-remediation-a').then(r => !!r)")
        if hsk79_cached:
            break
        page.wait_for_timeout(1000)
    check('390x844 HSK 7-9 optional data is cached for first offline open', hsk79_cached)
    context.set_offline(True)
    page.reload(wait_until='domcontentloaded')
    page.wait_for_timeout(800)
    check('390x844 offline reload serves the app shell', 'HỌC TIẾNG TRUNG BVT' in page.title(), page.title())
    open_lesson(page, '1')
    check('390x844 offline HSK 1 lesson opens', 'HSK 1' in page.locator('#course-lesson .course-head').inner_text())
    back_to_levels(page)
    open_lesson(page, '7')
    check('390x844 offline C1 lesson opens', 'C1' in page.locator('#course-lesson .course-head').inner_text())
    check('390x844 no page errors in offline checks', not errors, '; '.join(errors[:3]))
    context.close()


def main():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=CHROMIUM, headless=True, args=['--no-sandbox'])
        for width, height in VIEWPORTS:
            run_viewport(browser, width, height)
        run_loading_retry_reload(browser)
        run_offline_check(browser)
        browser.close()
    failures = [item for item in CHECKS if not item[1]]
    for name, ok, detail in CHECKS:
        print(('PASS' if ok else 'FAIL') + ' ' + name + ((' :: ' + detail) if detail and not ok else ''))
    for message in NOTES:
        print('NOTE ' + message)
    print('\n%d checks, %d passed, %d failed' % (len(CHECKS), len(CHECKS) - len(failures), len(failures)))
    sys.exit(1 if failures else 0)


if __name__ == '__main__':
    main()
