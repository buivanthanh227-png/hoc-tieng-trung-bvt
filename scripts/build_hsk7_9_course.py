#!/usr/bin/env python3
"""Build data/hsk7-9-course-lessons.json from verified CTI sources and BVT authored content.

Sources (never modified):
  data/hsk-3.0-cti-2026-12-05.json      11,000 CTI records; HSK 7-9 = 5,600 (levelName 七-九级)
  data/menu1-grammar-593-vi.json        593 CTI grammar items; HSK 7-9 = 134 (level "7-9")
  data/cvdict-vi-2024-tones-122523.json Vietnamese dictionary for meaning cross-check

Authored by BVT (content/hsk7-9):
  glosses/part-*.txt                    Vietnamese glosses for words without a strict CVDICT match
  grammar-notes.json                    usage + common-error note per CTI grammar ID
  lessons/lesson-NN.json                45 lessons (metadata + original texts)
"""
import glob
import json
import os
import re
import sys
from collections import Counter, defaultdict

from pypinyin import Style, pinyin

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
CONTENT = os.path.join(ROOT, 'content', 'hsk7-9')
OUT = os.path.join(DATA, 'hsk7-9-course-lessons.json')

TOTAL_WORDS = 5600
TOTAL_GRAMMAR = 134
TOTAL_LESSONS = 45

# HSK 7 words whose CVDICT first sense is a place name, surname, or measure-word
# annotation. Keyed by CTI word ID; glosses authored for this course.
HSK7_GLOSS_OVERRIDES = {
    '9675': 'văn; chữ viết; văn hóa',
    '10430': 'truyện ngụ ngôn',
    '6240': 'đề phòng; cảnh giác',
    '8451': 'phê phán; phê bình',
    '9939': 'hiểu biết; kinh nghiệm rút ra',
    '7951': 'lập phương; mét khối',
    '8723': 'trí tuệ cảm xúc (EQ)',
    '9945': 'mối lo trong lòng; tâm sự',
    '9626': 'uy tín',
    '10616': 'chân lý',
    '10661': 'chính hãng; hợp pháp',
    '5533': 'phơi sáng; phơi bày',
    '5414': 'ổn định; yên ổn',
    '11000': 'quyết định; làm chủ',
    '6717': 'cao minh; xuất sắc; giỏi',
    '6179': 'nước ngọt',
    '9906': 'khá giả; sung túc',
    '7404': 'khỏe đẹp; thể hình',
    '8507': 'đồng bằng',
    '6297': 'tượng điêu khắc',
    '8497': 'nhà một tầng; nhà trệt',
    '8215': 'khuôn mặt; diện mạo',
    '7787': 'uy tín; lời khen của công chúng',
    '9483': 'đồng chí',
    '9482': 'đồng nghiệp; người cùng ngành',
    '10318': 'động cơ',
}

# HSK 8-9 words whose CVDICT first sense is a place name, an archaic sense or a
# measure-word annotation. Keyed by CTI word ID; glosses authored for this course.
HSK8_GLOSS_OVERRIDES = {
    '10297': 'ý nghĩa; hàm ý; có nghĩa là',
    '8802': 'lượt người',
    '9526': 'đề cao; coi trọng',
    '9990': 'tỉnh ngộ; nhận ra',
    '9614': 'chuyện đã qua; quá khứ',
    '7120': 'đáng giá; có lợi',
    '9355': 'tìm hiểu; nghiên cứu',
    '7718': 'đăng (trên báo hoặc tạp chí)',
    '10679': 'séc (ngân hàng)',
    '6336': 'hiểu chuyện; biết điều; hiểu lẽ',
    '7737': 'cân nhắc; xem xét',
    '8830': 'lịch trình; lịch làm việc',
    '10332': 'con dấu; ấn',
    '8994': 'thẩm tra; xem xét',
    '8824': 'nhiệm kỳ',
    '5426': 'vụ án; vụ việc',
    '8861': 'bắt đầu từ; bắt tay vào',
    '8823': 'bổ nhiệm',
    '7953': 'lập công',
    '8498': 'hòa bình; yên ổn; ôn hòa',
    '8881': 'rải rác; rơi vãi',
    '6454': 'pháp nhân',
    '7180': 'né tránh; tránh né',
    '6887': 'vụ kiện; kiện tụng',
    '9697': 'vu khống; bôi nhọ',
    '7789': 'nói lắp; nói cà lăm',
    '6429': 'cái tát',
    '5452': 'hống hách; độc đoán; bá đạo',
    '6128': 'cùng lắm thì; chuyện lớn',
    '9123': 'tỷ suất người xem',
    '6144': 'ngỗng trời',
    '9985': 'hành tinh',
    '8713': 'trong lành; tươi mát; mới mẻ',
    '9978': 'hệ sao; thiên hà',
    '9830': 'bẩm sinh; thiên bẩm',
    '8709': 'trong trẻo; giòn; vui tai',
    '10379': 'sơn; sơn dầu',
    '6359': 'hạt đậu; đỗ',
    '9111': 'quả hồng',
    '5501': 'băng bó',
    '6242': 'sáo trúc',
    '6643': 'cái rìu',
    '9167': 'cái lược',
    '9350': 'chăn; mền',
    '10823': 'cột',
    '6534': 'xà phòng',
    '5435': 'bát quái; tin đồn; chuyện phiếm',
    '5855': 'đĩa nhạc; album',
    '5772': 'tham khảo; yết kiến',
    '7271': 'là đủ; chỉ cần... là được; có thể ngay',
    '5866': 'kéo; xé; mua (vải, sợi); tán gẫu; buôn chuyện',
    '5729': 'không tính; không được coi là',
    '5659': 'mưa đá',
    '5686': 'thím; bác gái (vợ anh trai của cha)',
    '5685': 'bác trai (anh trai của cha)',
    '5607': 'pháo',
    '6178': 'mùa thấp điểm; mùa ế ẩm',
    '9331': 'thái bình; yên ổn',
    '8470': 'hẻo lánh; xa xôi',
    '5438': 'bàn tay; cái tát',
    '6132': 'phố lớn ngõ nhỏ; khắp nơi',
    '6133': 'làm quá lên; chuyện bé xé ra to',
    '6115': 'ngắt lời; đổi chủ đề',
    '9328': 'bào thai; lốp xe',
    '8646': 'khoang; giọng; điệu',
    '9589': 'đùa giỡn; chơi đùa; lợi dụng',
    '10886': 'tùy tình hình; chiếu cố hoàn cảnh',
    '9243': 'chuyện thường ngày; quá quen thuộc',
}


def read_json(path):
    with open(path, encoding='utf-8') as handle:
        return json.load(handle)


def norm_pinyin(value):
    text = str(value).lower().replace('u:', 'ü').replace('v', 'ü')
    return re.sub(r'[^a-zü]', '', text)


def load_cvdict():
    rows = read_json(os.path.join(DATA, 'cvdict-vi-2024-tones-122523.json'))
    index = defaultdict(list)
    for row in rows:
        index[row[1]].append(row)
    return index


def clean_gloss(text):
    text = str(text).replace('· ', '').replace('；', '; ').replace('，', ', ')
    text = re.sub(r'\s*;\s*', '; ', text).strip(' ;')
    return text


def load_glosses():
    by_word, by_id = {}, {}
    for path in sorted(glob.glob(os.path.join(CONTENT, 'glosses', 'part-*.txt'))):
        with open(path, encoding='utf-8') as handle:
            for line in handle:
                line = line.rstrip('\n')
                if '|' not in line:
                    continue
                key, gloss = line.split('|', 1)
                gloss = gloss.strip()
                if key.startswith('@'):
                    by_id[key[1:]] = gloss
                else:
                    by_word[key] = gloss
    return by_word, by_id


def load_supplemental():
    """Authored topical vocabulary outside the CTI HSK 7-9 band, each with a source."""
    path = os.path.join(CONTENT, 'extra-vocabulary.json')
    data = read_json(path)
    sources = data['sources']
    by_lesson, seen_ids, seen_words = {}, {}, {}
    for lesson_key, items in data['lessons'].items():
        number = int(lesson_key)
        rows = []
        for item in items:
            for field in ('id', 'word', 'pinyin', 'pos', 'vi', 'domain'):
                if not item.get(field):
                    raise SystemExit(f'supplemental {item.get("id")} is missing {field}')
            if not item.get('source'):
                raise SystemExit(f'supplemental {item["id"]} has no source')
            for code in item['source']:
                if code not in sources:
                    raise SystemExit(f'supplemental {item["id"]} cites unknown source {code}')
            if item['id'] in seen_ids:
                raise SystemExit(f'duplicate supplemental id {item["id"]}')
            if item['word'] in seen_words:
                raise SystemExit(f'duplicate supplemental word {item["word"]}')
            seen_ids[item['id']] = number
            seen_words[item['word']] = number
            rows.append({
                'id': item['id'],
                'word': item['word'],
                'headword': item['word'],
                'pinyin': item['pinyin'],
                'pos': item['pos'],
                'vi': item['vi'],
                'domain': item['domain'],
                'level': '7-9-bổ sung',
                'glossSource': 'BVT-SUPPLEMENT',
                'sourceRef': item['source'],
                'sourceNote': item.get('note', ''),
            })
        by_lesson[number] = rows
    return by_lesson, sources, seen_words


DOMAIN_RULES = [
    ('翻译', r'dịch|phiên dịch|ngữ pháp|phát âm|từ vựng|bản dịch|thuật ngữ|ngôn ngữ|chữ hán|pinyin|nghĩa'),
    ('数据', r'số liệu|tỉ lệ|thống kê|chỉ số|phần trăm|xu hướng|dự báo|đo đạc|tính toán|mức tăng|số lượng|trung bình|biểu đồ|dữ liệu'),
    ('环境', r'môi trường|sinh thái|ô nhiễm|khí hậu|rác|chất thải|bền vững|nóng lên|hạn hán|lũ|ngập|đất ngập|bảo vệ môi trường'),
    ('能源', r'năng lượng|dầu mỏ|điện|than|khí đốt|khoáng sản|tài nguyên|khai thác|tiết kiệm điện|pin|hạt nhân'),
    ('科技', r'khoa học|công nghệ|kỹ thuật|máy tính|mạng|thuật toán|vệ tinh|vũ trụ|tên lửa|kỹ thuật số|trí tuệ nhân tạo|radar|dữ liệu lớn|điện thoại|phần mềm|máy chủ|ổ cứng|màn hình'),
    ('健康', r'sức khỏe|bệnh|thuốc|chữa|y tế|bác sĩ|bệnh viện|phẫu|thương tật|vết thương|dinh dưỡng|thể lực|tiêu chảy|sốt|ung thư|thai|chẩn đoán|khám'),
    ('法律', r'pháp luật|luật|tòa án|kiện|tội|án|vi phạm|hợp đồng|chứng cứ|chứng từ|công chứng|cảnh sát|tù|tống tiền|lừa đảo|trộm|cướp|giấy phép|quy định|hiến pháp|tố tụng|quyền lợi|bồi thường'),
    ('经济', r'kinh tế|thị trường|vốn|tài chính|ngân hàng|thuế|giá cả|thương mại|đầu tư|cổ đông|cổ tức|lợi nhuận|lạm phát|ngân sách|tín dụng|trái phiếu|chứng khoán|ngoại hối|thặng dư|bán buôn|bán lẻ|phá giá|đấu thầu'),
    ('管理', r'quản lý|tổ chức|nhân sự|chức vụ|bổ nhiệm|hội đồng|chiến lược|kế hoạch|hiệu suất|điều hành|doanh nghiệp|biên chế|thăng chức|sa thải|tuyển|ca làm|phân xưởng|dây chuyền'),
    ('教育', r'giáo dục|học tập|trường|giảng|sinh viên|tri thức|đào tạo|kỳ thi|văn bằng|sư phạm|giáo trình|bài giảng|lớp học|học bổng|tốt nghiệp|luận văn|học thuật|nghiên cứu sinh'),
    ('媒体', r'truyền thông|báo chí|tin tức|quảng cáo|mạng xã hội|dư luận|phát thanh|truyền hình|phỏng vấn|tiết lộ|bản tin|tờ rơi|áp phích|khẩu hiệu|tỉ suất'),
    ('文化', r'văn hóa|truyền thống|lễ hội|phong tục|tôn giáo|thơ|văn học|nghệ thuật|âm nhạc|hội họa|lịch sử|di sản|kinh kịch|thư pháp|triều đại|tín ngưỡng|nhạc'),
    ('文学', r'tiểu thuyết|tác giả|nhân vật|cốt truyện|thẩm mỹ|thơ ca|truyện|ngụ ngôn|hồi ký|biên kịch|vở diễn|tình tiết|văn chương|bút mực'),
    ('心理', r'tâm lý|cảm xúc|buồn|lo lắng|sợ|căng thẳng|tự tin|tính cách|tinh thần|trí nhớ|động cơ|trầm cảm|hoảng|chán nản|vui vẻ|u sầu|ghen'),
    ('社会', r'xã hội|cộng đồng|tầng lớp|giai cấp|công dân|nhân khẩu|di cư|đô thị|nông thôn|dân số|người dân|cư dân|hộ khẩu|an sinh|bình đẳng|phân biệt đối xử'),
    ('政策', r'chính sách|chính phủ|nhà nước|quốc gia|hành chính|cải cách|thể chế|dân chủ|ngoại giao|quốc hội|bộ trưởng|chính quyền|chủ quyền|lãnh thổ|quốc tế'),
    ('商务', r'kinh doanh|đàm phán|thương lượng|khách hàng|đối tác|tiếp thị|thương hiệu|mua bán|bán hàng|hợp tác|xúc tiến|chuỗi cung ứng|sáp nhập|liên doanh'),
    ('职场', r'công việc|nhân viên|đồng nghiệp|lương|nghỉ phép|văn phòng|công sở|thực tập|nghề nghiệp|tay nghề|thợ|kỹ sư'),
    ('辩论', r'tranh luận|phản bác|thuyết phục|nhượng bộ|đối lập|chất vấn|phản biện|bảo vệ quan điểm|ngụy biện|lập luận|biện hộ|đối đầu|tranh chấp'),
    ('学术', r'học thuật|khái niệm|lý thuyết|giả thuyết|phân tích|chứng minh|nghiên cứu|tài liệu|học thuyết|triết|phạm trù|quy nạp|diễn dịch|định nghĩa|luận điểm|luận cứ|kết luận'),
    ('表达', r'nói|lời|phát biểu|diễn thuyết|thảo luận|ý kiến|quan điểm|trình bày|giải thích|miêu tả|kể|ngôn từ|thuyết trình|giao tiếp|hội thoại|đối thoại'),
    ('伦理', r'đạo đức|đức hạnh|thiện|ác|trung thành|hiếu thảo|liêm khiết|trách nhiệm|lương tâm|giá trị|nhân phẩm|tôn nghiêm|danh dự'),
    ('军事', r'quân sự|quân đội|chiến tranh|chiến lược|vũ khí|binh lính|sĩ quan|tấn công|phòng thủ|tàu chiến|không quân|lục quân|chiến dịch|trận địa'),
    ('交通', r'giao thông|đường|xe|tàu|máy bay|sân bay|vận tải|hàng không|đường sắt|cầu vượt|vô lăng|lái xe|chuyến|hành khách'),
    ('农业', r'nông nghiệp|nông dân|trồng trọt|thu hoạch|ngũ cốc|giống|phân bón|thủy sản|chăn nuôi|đồng ruộng|mùa màng|đất đai'),
    ('工业', r'công nghiệp|nhà máy|sản xuất|sản phẩm|chế tạo|vật liệu|thép|xi măng|máy móc|năng suất|gia công|thiết bị|lắp ráp'),
    ('体育', r'thể thao|thi đấu|vận động viên|giải đấu|chức vô địch|bóng|chạy|bơi|luyện tập|sân vận động|trọng tài|kỷ lục'),
    ('饮食', r'ăn|món|thức ăn|nấu|nhà hàng|trà|cà phê|rượu|vị|ngon|bếp|thực phẩm|đồ uống|tiệc'),
    ('自然', r'thiên nhiên|núi|sông|biển|rừng|thời tiết|mưa|gió|tuyết|bão|động đất|sóng thần|sao|trăng|mặt trời|động vật|thực vật|loài|cây|chim|thú|cá'),
    ('情感', r'tình cảm|yêu|thương|nhớ|hạnh phúc|vui|buồn|cô đơn|tình yêu|hôn nhân|gia đình|vợ|chồng|con|cha|mẹ|bạn bè|thân thiết'),
    ('身体', r'cơ thể|đầu|mặt|tay|chân|mắt|tai|mũi|miệng|răng|da|máu|xương|tim|phổi|dạ dày|não|thận|gan'),
    ('时间', r'thời gian|năm|tháng|ngày|giờ|phút|sớm|muộn|trước|sau|ngay lập tức|kéo dài|tức thời|thường xuyên|tạm thời|vĩnh viễn'),
    ('空间', r'không gian|vị trí|phía|trên|dưới|trong|ngoài|giữa|khu vực|địa điểm|nơi|chỗ|khoảng'),
]

DOMAINS = [name for name, _ in DOMAIN_RULES]
DOMAIN_PATTERNS = [(name, re.compile(pattern, re.I)) for name, pattern in DOMAIN_RULES]


def classify(gloss):
    for name, pattern in DOMAIN_PATTERNS:
        if pattern.search(gloss):
            return name
    return '通用'


DE_WORDS = set("""得到 得出 获得 取得 值得 记得 觉得 晓得 懂得 舍得 难得 使得 显得 免得 懒得
恨不得 来得及 不得不 患得患失 心得 得意 得罪 得失 得分 得力 得知 得以 不得已 不得 舍不得
巴不得 怪不得 由不得 怨不得 说不得 使不得 不见得 只得 要不得 了不得 得体""".split())

# Adverbial 地 is read de; noun 地 (land, place) stays dì. The previous
# character-only test converted noun 地 to de in phrases such as 这片地,
# 地铁 and 地价, so match the preceding modifier instead.
DE_HEADS = set("""准确 实实在在 忙不迭 翻来覆去 出色 神秘 不好意思 心平气和 不停 针对性 勇敢 合理
清楚 认真 谦虚 由衷 真心 忠实 连说带笑 静悄悄 七拐八绕 更快 平等 夜以继日 一次一次 慢慢 稳定
系统 不断 逐渐 紧紧 深深 远远 高高 好好 早早 快快 匆匆 纷纷 偷偷 暗暗 缓缓 徐徐 亲自
独自 特意 故意 专门 互相 相互 共同 同样 相反 一般 具体 相对 绝对 完全 彻底 充分 有效
成功 顺利 安全 健康 正常 自然 自觉 主动 被动 积极 消极 仔细 小心 大声 小声 高兴 愉快
满意 失望 惊讶 愤怒 激动 紧张 安静 平静 冷静 热情 亲切 温柔 严厉 耐心 细心 粗心 努力
刻苦 勤奋 懒散 迅速 缓慢 匆忙 悠闲 轻松 艰难 困难 容易 简单 复杂 明确 模糊 精确 详细
简要 概括 抽象 形象 生动 深刻 浅显 通俗 专业 科学 合法 正式 公开 秘密 私下 单独 分别
各自 以偏概全""".split())

DE_SINGLE = set("忽猛蓦倏霍腾唰")

DE_REDUP = set("""慢慢 轻轻 悄悄 静静 默默 渐渐 紧紧 深深 远远 高高 好好 早早 快快 匆匆 纷纷
偷偷 暗暗 缓缓 徐徐 一一 步步 层层 件件 样样 种种 处处 人人 天天 年年 月月 日日 时时
刻刻 声声 字字 句句 条条 片片 朵朵 颗颗 粒粒 滴滴 点点 丝丝 缕缕 阵阵 场场 次次 回回
遍遍 趟趟 番番 通通 统统""".split())


def is_adverbial_de(text, index):
    head = text[max(0, index - 5):index]
    if not head:
        return False
    if head[-1] == '然' or head[-1] in DE_SINGLE:
        return True
    if len(head) >= 2 and head[-2:] in DE_REDUP:
        return True
    return any(head.endswith(item) for item in DE_HEADS)


# These words contain 一 as a fixed morpheme read yī, not a numeral that takes
# tone sandhi before the following syllable (第一, 同一, 统一, 唯一, 单一, 一般).
YI_FIXED_PREV = set('第同统唯单逐纯归合均专一')
YI_FIXED_NEXT = set('一般斑')
# 同/统/单 also end common words, so only treat the following 一 as fixed when
# the two-character sequence is not a cross-word boundary (合同一经, 共同一致,
# 传统一脉, 菜单一张).
TONG_WORD_PREFIX = set('合共相不赞认会偕雷如连随陪大等异')
TONGYI_WORD_PREFIX = set('传系正法道血体笼')
DAN_WORD_PREFIX = set('菜账名清单订买床被传简孤单')


def is_fixed_yi(chars, index):
    previous = chars[index - 1] if index else ''
    following = chars[index + 1] if index + 1 < len(chars) else ''
    before_previous = chars[index - 2] if index >= 2 else ''
    if following in YI_FIXED_NEXT:
        return True
    if previous == '同':
        return before_previous not in TONG_WORD_PREFIX
    if previous == '统':
        return before_previous not in TONGYI_WORD_PREFIX
    if previous == '单':
        return before_previous not in DAN_WORD_PREFIX
    return previous in YI_FIXED_PREV


NEUTRAL_WORDS = {
    '地方': 'dì fang', '意思': 'yì si', '合同': 'hé tong', '清楚': 'qīng chu',
    '商量': 'shāng liang', '明白': 'míng bai', '东西': 'dōng xi', '朋友': 'péng you',
    '时候': 'shí hou', '知道': 'zhī dao', '认识': 'rèn shi', '喜欢': 'xǐ huan',
    '觉得': 'jué de', '记得': 'jì de', '懂得': 'dǒng de', '晓得': 'xiǎo de',
    '舍得': 'shě de', '使得': 'shǐ de', '显得': 'xiǎn de', '免得': 'miǎn de',
    '懒得': 'lǎn de',
}

# pypinyin picks the wrong reading for these phrases; readings follow the CTI word list.
PHRASE_PINYIN = {
    '工作坊': 'gōng zuò fāng',
    '一场': 'yì chǎng',
    '一幢': 'yí zhuàng',
    '相关': 'xiāng guān',
    '给水': 'gěi shuǐ',
    '框架': 'kuàng jià',
    '难处': 'nán chù',
    '得体': 'dé tǐ',
}

TONE_MARKS = {
    'ā': 1, 'á': 2, 'ǎ': 3, 'à': 4,
    'ē': 1, 'é': 2, 'ě': 3, 'è': 4,
    'ī': 1, 'í': 2, 'ǐ': 3, 'ì': 4,
    'ō': 1, 'ó': 2, 'ǒ': 3, 'ò': 4,
    'ū': 1, 'ú': 2, 'ǔ': 3, 'ù': 4,
    'ǖ': 1, 'ǘ': 2, 'ǚ': 3, 'ǜ': 4,
}


def syllable_tone(syllable):
    for char in syllable:
        if char in TONE_MARKS:
            return TONE_MARKS[char]
    return 0


def build_pinyin(text, overrides=None):
    """Phrase-aware Pinyin; adds 不/一 tone sandhi, neutral-tone words and tightens punctuation spacing."""
    if not text:
        return ''
    syllables = pinyin(text, style=Style.TONE, errors=lambda chars: list(chars))
    flat = [item[0] if item else '' for item in syllables]
    chars = list(text)
    for index, char in enumerate(chars):
        if index + 1 >= len(chars):
            continue
        following = flat[index + 1] or ''
        tone = syllable_tone(following)
        if char == '不' and tone == 4:
            flat[index] = 'bú'
        if char == '一' and is_fixed_yi(chars, index):
            flat[index] = 'yī'
        elif char == '一' and flat[index] == 'yī' and tone:
            flat[index] = 'yí' if tone == 4 else 'yì'
    for index, char in enumerate(chars):
        before = ''.join(chars[max(0, index - 1):index + 1])
        after = ''.join(chars[index:index + 2])
        if char == '地' and flat[index] == 'dì' and is_adverbial_de(text, index):
            flat[index] = 'de'
        if char == '得' and flat[index] == 'dé' and before not in DE_WORDS and after not in DE_WORDS:
            flat[index] = 'de'
        if char == '东' and after == '东西' and ''.join(chars[index:index + 3]) not in ('东西方', '东西南', '东西北'):
            flat[index] = 'dōng'
            flat[index + 1] = 'xi'
    for index in range(len(chars) - 1):
        pair = ''.join(chars[index:index + 2])
        if pair in NEUTRAL_WORDS and pair != '东西':
            parts = NEUTRAL_WORDS[pair].split()
            flat[index], flat[index + 1] = parts[0], parts[1]
    if overrides and len(flat) == len(chars):
        for phrase, value in overrides.items():
            replacement = value.split() if isinstance(value, str) else list(value)
            if len(replacement) != len(phrase):
                continue
            start = 0
            while True:
                index = text.find(phrase, start)
                if index < 0:
                    break
                flat[index:index + len(phrase)] = replacement
                start = index + len(phrase)
    for phrase, reading in PHRASE_PINYIN.items():
        start = 0
        while True:
            index = text.find(phrase, start)
            if index < 0:
                break
            flat[index:index + len(phrase)] = reading.split()
            start = index + len(phrase)
    ascii_run = re.compile(r'[A-Za-z0-9āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+(?:[.,][0-9]+)*%?')
    index = 0
    while index < len(chars):
        match = ascii_run.match(text, index)
        if match and match.end() > index:
            end = match.end()
            flat[index] = ''.join(flat[index:end])
            flat[index + 1:end] = [''] * (end - index - 1)
            index = end
        else:
            index += 1

    out = []
    for char, syllable in zip(chars, flat):
        if re.match(r'[，。！？；：、）》”’]', char):
            if out:
                out[-1] = out[-1].rstrip()
            out.append(syllable)
        else:
            out.append(syllable)
    text_out = ' '.join(item for item in out if item != '')
    text_out = re.sub(r' {2,}', ' ', text_out)
    text_out = re.sub(r'\s+([，。！？；：、）》”’])', r'\1', text_out)
    text_out = re.sub(r'([（《“‘])\s+', r'\1', text_out)
    return text_out.strip()


def difficulty(record, char_weight):
    chars = [char for char in record['word'] if '\u4e00' <= char <= '\u9fff']
    if not chars:
        return 0
    score = sum(char_weight.get(char, 3.2) for char in chars) / len(chars)
    return score + 0.25 * max(0, len(chars) - 2)


def char_weights(records):
    """Rarer character = higher weight, estimated from the HSK 1-6 bands of the CTI snapshot."""
    weights = defaultdict(float)
    totals = defaultdict(int)
    for record in records:
        level = record['levelName']
        band = 0
        for order, prefix in enumerate(['一', '二', '三', '四', '五', '六']):
            if level.startswith(prefix):
                band = order
        if level.startswith('七'):
            band = 7
        for char in record['word']:
            if '\u4e00' <= char <= '\u9fff':
                weights[char] += band
                totals[char] += 1
    return {char: weights[char] / totals[char] for char in weights}


def main():
    snapshot = read_json(os.path.join(DATA, 'hsk-3.0-cti-2026-12-05.json'))
    assert snapshot['total'] == 11000, 'CTI snapshot must contain 11,000 records'
    assert snapshot['primaryLevelCounts']['七-九级'] == TOTAL_WORDS
    records = [row for row in snapshot['records'] if row['levelName'] == '七-九级']
    assert len(records) == TOTAL_WORDS, f'expected {TOTAL_WORDS} HSK 7-9 records, found {len(records)}'

    grammar_source = read_json(os.path.join(DATA, 'menu1-grammar-593-vi.json'))
    grammar = [item for item in grammar_source['records'] if item['level'] == '7-9']
    assert len(grammar) == TOTAL_GRAMMAR, f'expected {TOTAL_GRAMMAR} grammar items, found {len(grammar)}'
    grammar.sort(key=lambda item: item['id'])

    cvdict = load_cvdict()
    gloss_by_word, gloss_by_id = load_glosses()
    grammar_notes = read_json(os.path.join(CONTENT, 'grammar-notes.json'))
    grammar_overrides_path = os.path.join(CONTENT, 'grammar-overrides.json')
    grammar_overrides = read_json(grammar_overrides_path) if os.path.exists(grammar_overrides_path) else {}
    supplemental, supplemental_sources, supplemental_words = load_supplemental()

    entries, unresolved = {}, []
    for record in records:
        gloss = gloss_by_id.get(record['id']) or gloss_by_word.get(record['word'])
        source = 'BVT'
        if not gloss:
            rows = [row for row in cvdict.get(record['word'], []) if norm_pinyin(row[2]) == norm_pinyin(record['pinyin'])]
            if rows:
                gloss = clean_gloss(rows[0][3])
                source = 'CVDICT'
            else:
                unresolved.append(record['word'])
                gloss = ''
        entries[record['id']] = {
            'id': record['id'],
            'word': record['word'],
            'headword': re.sub(r'\d+$', '', record['word']),
            'pinyin': record['pinyin'],
            'pos': record.get('cixing', ''),
            'vi': gloss,
            'glossSource': source,
            'level': '7-9',
            'domain': classify(gloss),
        }
    if unresolved:
        raise SystemExit('Unresolved Vietnamese glosses: ' + ', '.join(unresolved[:30]))

    lessons = []
    for path in sorted(glob.glob(os.path.join(CONTENT, 'lessons', 'lesson-*.json'))):
        lessons.append(read_json(path))
    full_course = len(lessons) == TOTAL_LESSONS
    if not full_course and '--partial' not in sys.argv:
        raise SystemExit(f'expected {TOTAL_LESSONS} authored lessons, found {len(lessons)}; use --partial to validate a batch')
    for index, lesson in enumerate(lessons, 1):
        assert lesson['n'] == index, f'lesson numbering broken at lesson {index}'
    phases = Counter(lesson['phase'] for lesson in lessons)
    if full_course:
        assert phases == Counter({1: 15, 2: 15, 3: 15}), f'phases must be 15/15/15, got {phases}'

    weights = char_weights(snapshot['records'])
    for entry in entries.values():
        entry['difficulty'] = round(difficulty({'word': entry['word']}, weights), 3)
    for rows in supplemental.values():
        for entry in rows:
            entry['difficulty'] = round(difficulty({'word': entry['word']}, weights), 3)

    assigned, key_warnings = {}, []
    for lesson in lessons:
        for word in lesson['keyWords']:
            matches = [entry for entry in entries.values() if entry['headword'] == word]
            if not matches:
                if word in supplemental_words:
                    continue
                key_warnings.append(f"lesson {lesson['n']}: '{word}' is outside the HSK 7-9 CTI and supplemental sets")
                continue
            for match in matches:
                if match['id'] in assigned and assigned[match['id']] != lesson['n']:
                    key_warnings.append(f"lesson {lesson['n']}: '{word}' already reserved by lesson {assigned[match['id']]}")
                    continue
                assigned[match['id']] = lesson['n']

    quotas = [125 if (index - 1) % 9 < 4 else 124 for index in range(1, TOTAL_LESSONS + 1)]
    assert sum(quotas) == TOTAL_WORDS, f'quota total {sum(quotas)} != {TOTAL_WORDS}'
    assert quotas.count(125) == 20 and quotas.count(124) == 25

    buckets = defaultdict(list)
    for entry in entries.values():
        if entry['id'] in assigned:
            continue
        buckets[entry['domain']].append(entry)
    for bucket in buckets.values():
        bucket.sort(key=lambda item: (item['difficulty'], int(item['id'])))

    used = set()
    for lesson, quota in zip(lessons, quotas):
        explicit = [str(word_id) for word_id in lesson.get('vocabularyIds', [])]
        extras = supplemental.get(lesson['n'], [])
        if explicit:
            chosen = []
            for word_id in explicit:
                if word_id not in entries:
                    raise SystemExit(f"Lesson {lesson['n']}: word {word_id} is not in the HSK 7-9 CTI set")
                if word_id in used:
                    raise SystemExit(f"Lesson {lesson['n']}: word {word_id} is already used by an earlier lesson")
                used.add(word_id)
                chosen.append(entries[word_id])
            cti_words = {entry['headword'] for entry in chosen}
            for extra in extras:
                if extra['word'] in cti_words:
                    raise SystemExit(f"Lesson {lesson['n']}: supplemental '{extra['word']}' duplicates a CTI word in the same lesson")
            if len(chosen) + len(extras) != quota:
                raise SystemExit(f"Lesson {lesson['n']} declares {len(chosen)} CTI + {len(extras)} supplemental words, expected {quota}")
            chosen = chosen + extras
            lesson['_ctiCount'] = len(explicit)
            lesson['_supplementalCount'] = len(extras)
        else:
            chosen = [entries[entry_id] for entry_id, number in assigned.items() if number == lesson['n']]
            for domain in list(lesson['domains']) + DOMAINS + ['通用']:
                if len(chosen) >= quota:
                    break
                bucket = buckets.get(domain, [])
                while bucket and len(chosen) < quota:
                    chosen.append(bucket.pop(0))
            if len(chosen) != quota:
                raise SystemExit(f"Lesson {lesson['n']} cannot be filled: {len(chosen)}/{quota}")
            used.update(entry['id'] for entry in chosen)
        lesson['_words'] = sorted(chosen, key=lambda item: (item['difficulty'], int(item['id']) if item['id'].isdigit() else 10 ** 9))

    leftover = [entry for bucket in buckets.values() for entry in bucket]
    auto_filled = any(not lesson.get('vocabularyIds') for lesson in lessons)
    if full_course:
        unused_path = os.path.join(CONTENT, 'vocabulary-unused-cti.json')
        unused = read_json(unused_path)
        unused_ids = {str(item['id']) for item in unused['records']}
        if len(unused_ids) != unused['count']:
            raise SystemExit('unused CTI record count mismatch')
        if unused_ids & used:
            raise SystemExit(f'unused CTI list overlaps assigned words: {sorted(unused_ids & used)[:5]}')
        if used | unused_ids != set(entries):
            raise SystemExit(f'vocabulary accounting {len(used)} used + {len(unused_ids)} unused != {TOTAL_WORDS}')
        if auto_filled and leftover:
            raise SystemExit(f'{len(leftover)} vocabulary entries were not assigned to a lesson')

    allocation = {item['lessonNumber']: item['grammarIds'] for item in read_json(os.path.join(CONTENT, 'grammar-allocation.json'))['allocations']}
    grammar_by_id = {item['id']: item for item in grammar}
    used_grammar = []
    result = {
        'version': 'V43.0',
        'level': '7-9',
        'levelLabel': 'HSK 7–9',
        'title': 'GIÁO TRÌNH HSK 3.0 – HSK 7–9',
        'source': 'https://www.chinesetest.cn/syllabus',
        'sourceFile': 'data/hsk-3.0-cti-2026-12-05.json',
        'grammarSourceFile': 'data/menu1-grammar-593-vi.json',
        'totalVocabulary': TOTAL_WORDS,
        'totalGrammar': TOTAL_GRAMMAR,
        'totalLessons': TOTAL_LESSONS,
        'supplementalSourceFile': 'content/hsk7-9/extra-vocabulary.json',
        'unusedCtiFile': 'content/hsk7-9/vocabulary-unused-cti.json',
        'phases': [
            {'phase': 1, 'title': 'Giai đoạn 1 – Học thuật và diễn đạt nâng cao', 'lessons': 'Bài 1–15'},
            {'phase': 2, 'title': 'Giai đoạn 2 – Phân tích và ứng dụng chuyên sâu', 'lessons': 'Bài 16–30'},
            {'phase': 3, 'title': 'Giai đoạn 3 – Làm chủ ngôn ngữ và nghề nghiệp', 'lessons': 'Bài 31–45'},
        ],
        'notice': ('HSK 7–9 là một nhóm năng lực chung của CTI. Việc chia thành 3 giai đoạn và 45 bài '
                   'là cách tổ chức sư phạm của BVT, không phải phân chia cấp độ chính thức của CTI.'),
        'lessons': [],
    }

    for index, lesson in enumerate(lessons, 1):
        ids = list(lesson.get('grammarIds') or allocation.get(index, []))
        if allocation.get(index) and list(allocation[index]) != ids:
            raise SystemExit(f"Lesson {index}: grammarIds differ from grammar-allocation.json")
        if not ids:
            raise SystemExit(f"Lesson {index}: no grammar structure assigned")
        items = []
        for grammar_id in ids:
            if grammar_id not in grammar_by_id:
                raise SystemExit(f"Lesson {index}: grammar #{grammar_id} is not in the HSK 7-9 CTI set")
            if grammar_id in used_grammar:
                raise SystemExit(f"Lesson {index}: grammar #{grammar_id} already used by an earlier lesson")
            used_grammar.append(grammar_id)
            items.append(grammar_by_id[grammar_id])
        grammar_block = []
        for item in items:
            note = grammar_notes.get(str(item['id']))
            if not note or not note.get('usage') or not note.get('error'):
                raise SystemExit(f"Missing BVT grammar note for CTI #{item['id']}")
            override = grammar_overrides.get(str(item['id']), {})
            examples = override.get('examples') or item['examples'][:3]
            first = examples[0]
            grammar_block.append({
                'id': item['id'],
                'title': item['grammar'],
                'category': item['category'],
                'subcategory': item.get('subcategory', ''),
                'note': override.get('note', item['grammarVi']),
                'usage': override.get('usage', note['usage']),
                'error': override.get('error', note['error']),
                'zh': first['zh'],
                'py': first.get('pinyin', first.get('py', '')),
                'vi': first['vi'],
                'examples': [{'zh': ex['zh'], 'py': ex.get('pinyin', ex.get('py', '')), 'vi': ex['vi']} for ex in examples],
            })
        # HSK 7 (C1, lessons 1-15) carries part of speech; HSK 8-9 (lessons 16-45) keep their existing four-field shape.
        words = [[entry['id'], entry['headword'], entry['pinyin'], entry['vi']] for entry in lesson['_words']]
        for word, entry in zip(words, lesson['_words']):
            if lesson['n'] <= 15:
                word.append(entry.get('pos', ''))
            override = HSK7_GLOSS_OVERRIDES.get(str(word[0])) or HSK8_GLOSS_OVERRIDES.get(str(word[0]))
            if override:
                word[3] = override
        word_sources = [{
            'id': entry['id'],
            'type': 'CTI' if entry['glossSource'] in ('BVT', 'CVDICT') else 'SUPPLEMENT',
            'ref': entry.get('sourceRef', []),
        } for entry in lesson['_words']]
        pinyin_for = lambda text: build_pinyin(text, lesson.get('pinyinOverrides'))
        record = {
            'level': '7-9',
            'n': lesson['n'],
            'phase': lesson['phase'],
            'title': lesson['title'],
            'titlePinyin': pinyin_for(lesson['title']),
            'vi': lesson['vi'],
            'theme': lesson['theme'],
            'goals': lesson['goals'],
            'goalsPinyin': [''] * len(lesson['goals']),
            'pronunciation': [],
            'grammar': grammar_block,
            'dialogues': [],
            'listening': {},
            'reading': {},
            'recall': lesson['recall'],
            'quiz': lesson['quiz'],
            'writing': lesson['writing'],
            'writingPinyin': [pinyin_for(word) for word in lesson['writing']],
            'writingTask': {},
            'translation': {},
            'speaking': {},
            'words': words,
            'wordSources': word_sources,
            'wordCount': len(words),
            'ctiWordCount': lesson.get('_ctiCount', len(words)),
            'supplementalWordCount': lesson.get('_supplementalCount', 0),
        }
        for item in lesson['pronunciation']:
            record['pronunciation'].append([item['term'], item['note'], item['zh'], item.get('pinyin') or pinyin_for(item['zh']), item['vi'], '', '', ''])
        for dialogue in lesson['dialogues']:
            record['dialogues'].append({
                'title': dialogue['title'],
                'titlePinyin': pinyin_for(dialogue['title']),
                'lines': [[line[0], line[1], pinyin_for(line[1]), line[2], pinyin_for(line[0]), ''] for line in dialogue['lines']],
            })
        listening = lesson['listening']
        record['listening'] = {
            'zh': listening['zh'],
            'py': pinyin_for(listening['zh']),
            'vi': listening['vi'],
            'question': listening['question'],
            'questionPinyin': '',
            'options': listening['options'],
            'optionsPinyin': [''] * len(listening['options']),
            'answer': listening['answer'],
            'why': listening['why'],
            'whyPinyin': '',
        }
        reading = lesson['reading']
        record['reading'] = {
            'title': reading['title'],
            'titlePinyin': pinyin_for(reading['title']),
            'zh': reading['zh'],
            'py': pinyin_for(reading['zh']),
            'vi': reading['vi'],
            'viPinyin': '',
        }
        task = lesson['writingTask']
        record['writingTask'] = {
            'prompt': task['prompt'],
            'requirements': task['requirements'],
            'outline': task['outline'],
            'modelZh': task['modelZh'],
            'modelPinyin': pinyin_for(task['modelZh']),
            'modelVi': task['modelVi'],
            'criteria': task['criteria'],
        }
        translation = lesson['translation']
        record['translation'] = {
            'zh2vi': {
                'zh': translation['zh2vi']['zh'],
                'pinyin': pinyin_for(translation['zh2vi']['zh']),
                'vi': translation['zh2vi']['vi'],
                'notes': translation['zh2vi']['notes'],
            },
            'vi2zh': {
                'vi': translation['vi2zh']['vi'],
                'zh': translation['vi2zh']['zh'],
                'pinyin': pinyin_for(translation['vi2zh']['zh']),
                'notes': translation['vi2zh']['notes'],
            },
        }
        speaking = lesson['speaking']
        record['speaking'] = {
            'prompt': speaking['prompt'],
            'requirement': speaking['requirement'],
            'keywords': speaking['keywords'],
            'modelZh': speaking['modelZh'],
            'modelPinyin': pinyin_for(speaking['modelZh']),
            'modelVi': speaking['modelVi'],
            'criteria': speaking['criteria'],
        }
        body = ' '.join([
            ' '.join(line[1] for dialogue in record['dialogues'] for line in dialogue['lines']),
            record['listening']['zh'], record['reading']['zh'],
            record['writingTask']['modelZh'], record['translation']['zh2vi']['zh'],
            record['translation']['vi2zh']['zh'], record['speaking']['modelZh'],
            ' '.join(part[2] for part in record['pronunciation']),
        ])
        focus = [word[1] for word in words if word[1] in body]
        record['focusWords'] = focus[:12]
        record['textVocabularyHits'] = len(focus)
        result['lessons'].append(record)

    if full_course and (len(used_grammar) != TOTAL_GRAMMAR or set(used_grammar) != set(grammar_by_id)):
        raise SystemExit(f'grammar coverage {len(set(used_grammar))}/{TOTAL_GRAMMAR}')
    result['vocabularyStats'] = {
        'total': TOTAL_WORDS,
        'fromCvdict': sum(1 for entry in entries.values() if entry['glossSource'] == 'CVDICT'),
        'authoredByBvt': sum(1 for entry in entries.values() if entry['glossSource'] == 'BVT'),
        'ctiAssigned': sum(item.get('ctiWordCount', 0) for item in result['lessons']),
        'supplemental': sum(item.get('supplementalWordCount', 0) for item in result['lessons']),
        'supplementalSources': supplemental_sources,
    }
    if full_course:
        result['unusedCtiVocabulary'] = read_json(os.path.join(CONTENT, 'vocabulary-unused-cti.json'))
    result['domains'] = DOMAINS + ['通用']

    if not full_course:
        print('partial mode: validated', len(result['lessons']), 'lessons, no output written')
        for item in result['lessons']:
            print(f"lesson {item['n']:02d}: words={item['wordCount']} (cti {item['ctiWordCount']} + bổ sung {item['supplementalWordCount']}) grammar={len(item['grammar'])}")
        return

    with open(OUT, 'w', encoding='utf-8') as handle:
        json.dump(result, handle, ensure_ascii=False, indent=1)
        handle.write('\n')
    print('written', OUT)
    print('lessons', len(result['lessons']), 'words', sum(item['wordCount'] for item in result['lessons']))
    print('gloss sources', result['vocabularyStats'])
    print('grammar', sum(len(item['grammar']) for item in result['lessons']))
    if key_warnings:
        print('key word warnings (' + str(len(key_warnings)) + '):')
        for warning in key_warnings:
            print('  -', warning)
    for item in result['lessons']:
        body = ' '.join([
            ' '.join(line[1] for dialogue in item['dialogues'] for line in dialogue['lines']),
            item['listening']['zh'], item['reading']['zh'],
            item['writingTask']['modelZh'], item['translation']['zh2vi']['zh'],
            item['translation']['vi2zh']['zh'], item['speaking']['modelZh'],
            ' '.join(part[2] for part in item['pronunciation']),
        ])
        hits = sum(1 for word in item['words'] if word[1] and word[1] in body)
        print(f"lesson {item['n']:02d}: words={item['wordCount']} in-text={hits}")


if __name__ == '__main__':
    main()
