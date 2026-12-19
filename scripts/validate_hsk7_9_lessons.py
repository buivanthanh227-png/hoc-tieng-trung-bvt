#!/usr/bin/env python3
"""Independent validator for authored HSK 7-9 lesson files (batch by batch)."""
import glob
import importlib.util
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, 'content', 'hsk7-9')
DATA = os.path.join(ROOT, 'data')

PLACEHOLDER = re.compile(
    r'Câu mẫu sử dụng từ vựng bài học|Câu mẫu tự viết|Chú ý nhịp và trọng âm trong cụm|'
    r'Dùng để liên kết ý và diễn đạt chính xác|Cấu trúc được diễn giải trong ngữ cảnh lập luận|'
    r'Cấu trúc cần nhớ: xác định thành phần|Trong ví dụ, mẫu ngữ pháp này|'
    r'\bTODO\b|\bTBD\b|lorem ipsum|Nội dung đang cập nhật|Đang cập nhật', re.I)

REQUIRED_KEYS = ['n', 'phase', 'title', 'vi', 'theme', 'domains', 'grammarIds', 'vocabularyIds',
                 'goals', 'pronunciation', 'dialogues', 'listening', 'reading', 'recall',
                 'quiz', 'writing', 'writingTask', 'translation', 'speaking']

CJK = re.compile(r'[\u4e00-\u9fff]')


def load_builder():
    path = os.path.join(ROOT, 'scripts', 'build_hsk7_9_course.py')
    spec = importlib.util.spec_from_file_location('bvt_build', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class Report:
    def __init__(self):
        self.errors, self.warnings, self.checks = [], [], 0

    def check(self, condition, message):
        self.checks += 1
        if not condition:
            self.errors.append(message)

    def warn(self, message):
        self.warnings.append(message)


def chinese_fields(lesson):
    yield 'title', lesson['title']
    for index, item in enumerate(lesson['pronunciation']):
        yield f'pronunciation[{index}].zh', item['zh']
    for d_index, dialogue in enumerate(lesson['dialogues']):
        yield f'dialogues[{d_index}].title', dialogue['title']
        for l_index, line in enumerate(dialogue['lines']):
            yield f'dialogues[{d_index}].lines[{l_index}].zh', line[1]
    yield 'listening.zh', lesson['listening']['zh']
    yield 'reading.title', lesson['reading']['title']
    yield 'reading.zh', lesson['reading']['zh']
    yield 'writingTask.modelZh', lesson['writingTask']['modelZh']
    yield 'translation.zh2vi.zh', lesson['translation']['zh2vi']['zh']
    yield 'translation.vi2zh.zh', lesson['translation']['vi2zh']['zh']
    yield 'speaking.modelZh', lesson['speaking']['modelZh']


def main():
    report = Report()
    builder = load_builder()
    quota = {1: 125, 2: 125, 3: 125, 4: 125, 5: 124, 6: 124, 7: 124, 8: 124, 9: 124, 10: 125,
             11: 125, 12: 125, 13: 125, 14: 124, 15: 124,
             16: 124, 17: 124, 18: 124, 19: 125, 20: 125,
             21: 125, 22: 125, 23: 124, 24: 124, 25: 124,
             26: 124, 27: 124, 28: 125, 29: 125, 30: 125, 31: 125,
             32: 124, 33: 124, 34: 124, 35: 124,
             36: 124, 37: 125, 38: 125, 39: 125, 40: 125,
             41: 124, 42: 124, 43: 124, 44: 124, 45: 124}

    supplemental_data = json.load(open(os.path.join(CONTENT, 'extra-vocabulary.json'), encoding='utf-8'))
    supplemental_sources = supplemental_data['sources']
    supplemental = {number: items for number, items in supplemental_data['lessons'].items()}
    vocab_allocation = {item['lessonNumber']: item['vocabularyIds']
                        for item in json.load(open(os.path.join(CONTENT, 'vocabulary-allocation.json'), encoding='utf-8'))['allocations']}

    snapshot = json.load(open(os.path.join(DATA, 'hsk-3.0-cti-2026-12-05.json'), encoding='utf-8'))
    words = {row['id']: row for row in snapshot['records'] if row['levelName'] == '七-九级'}
    grammar_source = json.load(open(os.path.join(DATA, 'menu1-grammar-593-vi.json'), encoding='utf-8'))
    grammar = {item['id']: item for item in grammar_source['records'] if item['level'] == '7-9'}
    allocation = {item['lessonNumber']: item['grammarIds']
                  for item in json.load(open(os.path.join(CONTENT, 'grammar-allocation.json'), encoding='utf-8'))['allocations']}

    files = sorted(glob.glob(os.path.join(CONTENT, 'lessons', 'lesson-*.json')))
    report.check(bool(files), 'no lesson files found')
    seen_text, seen_words, seen_grammar = {}, set(), set()
    seen_extra_ids, seen_extra_words = set(), set()
    quiz_answers, listen_answers = [], []
    words_by_word = {row['word'] for row in snapshot['records'] if row['levelName'] == '七-九级'}
    stats = []

    # Pre-scan authored lessons so recall can reference vocabulary from the current or an earlier lesson.
    lesson_vocab = {}
    for path in files:
        try:
            doc = json.load(open(path, encoding='utf-8'))
        except json.JSONDecodeError:
            continue
        number = doc.get('n')
        if number is None:
            continue
        current = {words[str(item)]['word'] for item in doc.get('vocabularyIds', []) if str(item) in words}
        current |= {extra['word'] for extra in supplemental.get(str(number), [])}
        lesson_vocab[number] = current

    for path in files:
        name = os.path.basename(path)
        try:
            lesson = json.load(open(path, encoding='utf-8'))
        except json.JSONDecodeError as error:
            report.errors.append(f'{name}: invalid JSON ({error})')
            continue

        missing = [key for key in REQUIRED_KEYS if key not in lesson]
        report.check(not missing, f'{name}: missing keys {missing}')
        if missing:
            continue

        number = lesson['n']
        report.check(number in quota, f'{name}: unexpected lesson number {number}')

        # 14 sections
        report.check(3 <= len(lesson['goals']) <= 5, f'{name}: goals must be 3-5')
        report.check(len(lesson['pronunciation']) >= 3, f'{name}: need >=3 pronunciation items')
        report.check(len(lesson['dialogues']) == 3, f'{name}: need exactly 3 dialogues')
        report.check(len(lesson['recall']) >= 5, f'{name}: recall needs >=5 items')
        report.check(len(lesson['quiz']) >= 5, f'{name}: quiz needs >=5 items')
        report.check(len(lesson['writing']) >= 6, f'{name}: writing needs >=6 characters')

        for index, (prompt, options, answer, why) in enumerate(lesson['quiz']):
            report.check(len(options) == 3, f'{name}: quiz[{index}] needs 3 options')
            report.check(isinstance(answer, int) and 0 <= answer < len(options), f'{name}: quiz[{index}] answer out of range')
            report.check(bool(why.strip()), f'{name}: quiz[{index}] missing explanation')
            if number <= 15:
                quiz_answers.append(answer)

        listening = lesson['listening']
        report.check(len(listening['options']) == 3, f'{name}: listening needs 3 options')
        report.check(0 <= listening['answer'] < len(listening['options']), f'{name}: listening answer out of range')
        report.check(bool(listening['why'].strip()), f'{name}: listening missing explanation')
        report.check(bool(listening['vi'].strip()), f'{name}: listening missing Vietnamese translation')
        if number <= 15:
            listen_answers.append(listening['answer'])

        for dialogue in lesson['dialogues']:
            for line in dialogue['lines']:
                report.check(len(line) == 3, f'{name}: dialogue line must be [speaker, zh, vi]')
                report.check(bool(CJK.search(line[1])), f'{name}: dialogue line without Chinese')
                report.check(bool(line[2].strip()), f'{name}: dialogue line without Vietnamese')

        # translation, both directions, with notes
        for direction in ('zh2vi', 'vi2zh'):
            block = lesson['translation'][direction]
            for key in ('zh', 'vi', 'notes'):
                report.check(key in block and block[key], f'{name}: translation.{direction}.{key} empty')
            report.check(len(block['notes']) >= 3, f'{name}: translation.{direction} needs >=3 notes')
            report.check(bool(CJK.search(block['zh'])), f'{name}: translation.{direction}.zh without Chinese')

        report.check(len(lesson['writingTask']['modelZh']) >= 200, f'{name}: writing model too short')
        report.check(len(lesson['speaking']['modelZh']) >= 150, f'{name}: speaking model too short')
        report.check(len(lesson['reading']['zh']) >= 300, f'{name}: reading text too short')
        report.check(len(lesson['listening']['zh']) >= 80, f'{name}: listening text too short')

        # pinyin availability for every Chinese field
        for field, text in chinese_fields(lesson):
            report.check(bool(CJK.search(text)), f'{name}: {field} has no Chinese')
            pinyin = builder.build_pinyin(text)
            report.check(bool(pinyin.strip()), f'{name}: {field} produced empty pinyin')
            report.check(bool(re.search(r'[a-zü]', pinyin)), f'{name}: {field} pinyin has no letters')

        # duplicates: exact Chinese text reused across lessons or inside one lesson
        texts = [text for field, text in chinese_fields(lesson) if len(text) >= 20]
        for text in texts:
            if text in seen_text and seen_text[text] != number:
                report.errors.append(f'{name}: text duplicated from lesson {seen_text[text]}: {text[:24]}...')
            seen_text[text] = number
        report.check(len(set(texts)) == len(texts), f'{name}: duplicated long text inside the lesson')
        report.check(lesson['reading']['zh'] != lesson['listening']['zh'], f'{name}: reading equals listening')

        # placeholders
        blob = json.dumps(lesson, ensure_ascii=False)
        report.check(not PLACEHOLDER.search(blob), f'{name}: placeholder text found')

        # grammar allocation
        ids = list(lesson['grammarIds'])
        report.check(len(ids) == len(set(ids)), f'{name}: duplicated grammar ids')
        report.check(ids == allocation.get(number), f'{name}: grammarIds differ from grammar-allocation.json')
        report.check(2 <= len(ids) <= 4, f'{name}: grammar count must be 2-4')
        for grammar_id in ids:
            report.check(grammar_id in grammar, f'{name}: grammar #{grammar_id} not in CTI 7-9 set')
            report.check(grammar_id not in seen_grammar, f'{name}: grammar #{grammar_id} reused')
            seen_grammar.add(grammar_id)

        # vocabulary: CTI allocation + sourced supplemental terms
        vocab = [str(word_id) for word_id in lesson['vocabularyIds']]
        extras = supplemental.get(str(number), [])
        expected = quota.get(number)
        report.check(len(vocab) + len(extras) == expected,
                     f'{name}: {len(vocab)} CTI + {len(extras)} supplemental != quota {expected}')
        report.check(vocab == [str(item) for item in vocab_allocation.get(number, [])],
                     f'{name}: vocabularyIds differ from vocabulary-allocation.json')
        report.check(len(vocab) == len(set(vocab)), f'{name}: duplicated vocabulary ids')
        for word_id in vocab:
            key = str(word_id)
            report.check(key in words, f'{name}: word {word_id} not in CTI 7-9 set')
            report.check(key not in seen_words, f'{name}: word {word_id} reused across lessons')
            seen_words.add(key)
        cti_headwords = {words[key]['word'] for key in vocab if key in words}
        for extra in extras:
            report.check(bool(extra.get('id')), f'{name}: supplemental entry without id')
            report.check(extra['id'] not in seen_extra_ids, f'{name}: supplemental id {extra.get("id")} reused')
            seen_extra_ids.add(extra['id'])
            report.check(extra.get('word') not in cti_headwords,
                         f'{name}: supplemental {extra.get("word")} duplicates a CTI word in the same lesson')
            report.check(extra.get('word') not in seen_extra_words,
                         f'{name}: supplemental {extra.get("word")} reused across lessons')
            seen_extra_words.add(extra.get('word'))
            report.check(extra.get('word') not in words_by_word,
                         f'{name}: supplemental {extra.get("word")} is already a CTI 7-9 word')
            report.check(bool(extra.get('source')), f'{name}: supplemental {extra.get("id")} has no source')
            for code in extra.get('source') or []:
                report.check(code in supplemental_sources,
                             f'{name}: supplemental {extra.get("id")} cites unknown source {code}')
            for field in ('word', 'pinyin', 'pos', 'vi', 'domain'):
                report.check(bool(extra.get(field)), f'{name}: supplemental {extra.get("id")} missing {field}')
        for keyword in lesson['keyWords']:
            present = keyword in cti_headwords or keyword in {e['word'] for e in extras}
            if number <= 15:
                report.check(present, f'{name}: key word {keyword} is not in the lesson vocabulary')
            elif not present:
                report.warn(f'{name}: HSK 8-9 key word {keyword} is outside the lesson vocabulary (out of HSK 7 scope)')

        # Recall words must be taught in this lesson or an earlier one; never pull a word from a later lesson.
        recall_words = [item[1] for item in lesson['recall']]
        report.check(len(recall_words) == len(set(recall_words)), f'{name}: duplicated recall word')
        for recall_word in recall_words:
            if recall_word in lesson_vocab.get(number, set()):
                continue
            introduced_earlier = any(recall_word in lesson_vocab.get(earlier, set())
                                     for earlier in range(1, number))
            if number <= 15:
                report.check(introduced_earlier,
                             f'{name}: recall word {recall_word} is not introduced in this or an earlier lesson')
            elif not introduced_earlier:
                report.warn(f'{name}: HSK 8-9 recall word {recall_word} is not introduced in this or an earlier lesson (out of HSK 7 scope)')

        stats.append((number, len(vocab) + len(extras), len(ids), len(lesson['dialogues']), len(lesson['reading']['zh']), len(lesson['listening']['zh'])))

    # Answer positions must not reveal a fixed pattern; keep every option slot reasonably used.
    for label, answers in (('quiz', quiz_answers), ('listening', listen_answers)):
        if answers:
            for position in range(3):
                share = answers.count(position) / len(answers)
                report.check(0.15 <= share <= 0.60,
                             f'{label}: answer position {position} is imbalanced ({answers.count(position)}/{len(answers)})')

    print(f'files: {len(files)}  checks: {report.checks}')
    for row in stats:
        print('lesson %02d: words=%d grammar=%d dialogues=%d reading=%d chars listening=%d chars' % row)
    print(f'unique vocabulary: CTI {len(seen_words)} + supplemental {len(seen_extra_words)}  unique grammar: {len(seen_grammar)}')
    if report.warnings:
        print('warnings:')
        for item in report.warnings:
            print('  -', item)
    if report.errors:
        print(f'ERRORS ({len(report.errors)}):')
        for item in report.errors:
            print('  -', item)
        return 1
    print('RESULT: PASS')
    return 0


if __name__ == '__main__':
    sys.exit(main())
