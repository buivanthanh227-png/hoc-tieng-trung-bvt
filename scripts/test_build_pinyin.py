#!/usr/bin/env python3
"""Regression tests for build_pinyin() in build_hsk7_9_course.py.

Run with: python -m unittest scripts/test_build_pinyin.py
"""
import importlib.util
import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPEC = importlib.util.spec_from_file_location(
    'build_hsk7_9_course', os.path.join(ROOT, 'scripts', 'build_hsk7_9_course.py')
)
BUILDER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(BUILDER)


class BuildPinyinTest(unittest.TestCase):
    def test_numbers_and_percent_stay_together(self):
        self.assertEqual(
            BUILDER.build_pinyin('满意提升300%，增长2%。'),
            'mǎn yì tí shēng 300%， zēng zhǎng 2%。',
        )
        self.assertEqual(
            BUILDER.build_pinyin('增长了7%，达到9%。'),
            'zēng zhǎng le 7%， dá dào 9%。',
        )

    def test_decimal_and_thousands_separator(self):
        self.assertEqual(
            BUILDER.build_pinyin('3.5%的增长和1,000个用户。'),
            '3.5% de zēng zhǎng hé 1,000 gè yòng hù。',
        )

    def test_dates_and_plain_numbers(self):
        self.assertEqual(BUILDER.build_pinyin('2026年12月19日'), '2026 nián 12 yuè 19 rì')

    def test_latin_words_are_not_split(self):
        self.assertEqual(BUILDER.build_pinyin('AI可以帮助我们。'), 'AI kě yǐ bāng zhù wǒ men。')
        self.assertEqual(BUILDER.build_pinyin('T恤很贵。'), 'T xù hěn guì。')

    def test_punctuation_spacing(self):
        self.assertEqual(BUILDER.build_pinyin('你好，世界！'), 'nǐ hǎo， shì jiè！')
        self.assertEqual(BUILDER.build_pinyin('你好。你好！'), 'nǐ hǎo。 nǐ hǎo！')
        self.assertEqual(BUILDER.build_pinyin('（你好）'), '（nǐ hǎo）')

    def test_regular_pinyin_readings(self):
        self.assertEqual(BUILDER.build_pinyin('你好'), 'nǐ hǎo')
        self.assertEqual(BUILDER.build_pinyin('学习中文'), 'xué xí zhōng wén')
        self.assertEqual(BUILDER.build_pinyin('一场表演'), 'yì chǎng biǎo yǎn')
        self.assertEqual(BUILDER.build_pinyin('框架'), 'kuàng jià')

    def test_tone_sandhi_and_neutral_tone(self):
        self.assertEqual(BUILDER.build_pinyin('不是'), 'bú shì')
        self.assertEqual(BUILDER.build_pinyin('一个'), 'yí gè')
        self.assertEqual(BUILDER.build_pinyin('觉得'), 'jué de')
        self.assertEqual(BUILDER.build_pinyin('东西'), 'dōng xi')

    def test_numeral_yi_takes_tone_sandhi(self):
        cases = {
            '一幢两层高': 'yí zhuàng liǎng céng gāo',
            '谈一宗生意': 'tán yì zōng shēng yì',
            '一顿数落': 'yí dùn shǔ luò',
            '一种张弛有度': 'yì zhǒng zhāng chí yǒu dù',
            '一丝毫': 'yì sī háo',
            '一张地图': 'yì zhāng dì tú',
            '一本书': 'yì běn shū',
            '一遍': 'yí biàn',
            '一步一步': 'yí bù yí bù',
        }
        for text, expected in cases.items():
            self.assertEqual(BUILDER.build_pinyin(text), expected, text)

    def test_fixed_yi_words_keep_first_tone(self):
        cases = {
            '第一反应': 'dì yī fǎn yìng',
            '同一组': 'tóng yī zǔ',
            '统一思想': 'tǒng yī sī xiǎng',
            '唯一指标': 'wéi yī zhǐ biāo',
            '单一指标': 'dān yī zhǐ biāo',
            '一般': 'yī bān',
            '一一对应': 'yī yī duì yìng',
        }
        for text, expected in cases.items():
            self.assertEqual(BUILDER.build_pinyin(text), expected, text)

    def test_fixed_yi_guard_does_not_break_sandhi_compounds(self):
        self.assertEqual(BUILDER.build_pinyin('不一定'), 'bù yí dìng')
        self.assertEqual(BUILDER.build_pinyin('不一样'), 'bù yí yàng')
        self.assertEqual(BUILDER.build_pinyin('划一条专用道'), 'huà yì tiáo zhuān yòng dào')

    def test_fixed_yi_guard_does_not_cross_word_boundaries(self):
        cases = {
            '合同一经签署': 'hé tong yì jīng qiān shǔ',
            '系统一改': 'xì tǒng yì gǎi',
            '共同一致': 'gòng tóng yí zhì',
            '菜单一张': 'cài dān yì zhāng',
            '订单一张': 'dìng dān yì zhāng',
            '简单一点': 'jiǎn dān yì diǎn',
            '单单一个': 'dān dān yí gè',
            '传统一脉': 'chuán tǒng yí mài',
        }
        for text, expected in cases.items():
            self.assertEqual(BUILDER.build_pinyin(text), expected, text)

    def test_empty_input(self):
        self.assertEqual(BUILDER.build_pinyin(''), '')
        self.assertEqual(BUILDER.build_pinyin(None), '')


if __name__ == '__main__':
    unittest.main()
