#!/usr/bin/env python3
"""Suggest and allocate HSK 7-9 lesson vocabulary.

The script only *suggests* candidates. Each lesson keeps a hand-picked CORE list
in content/hsk7-9/vocabulary-core.json; the remaining quota is filled from the
same thematic field pool (ranked by field characters + Vietnamese gloss
concepts), so every allocated word belongs to the lesson's semantic field.
Output: content/hsk7-9/vocabulary-allocation.json
"""
import glob
import json
import os
import re
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
CONTENT = os.path.join(ROOT, 'content', 'hsk7-9')

PROFILES = {
    1: (set('言语言词句谈说讲述论辩译文字读写听问答意义思修话语篇辞'),
        r'ngôn ngữ|lời nói|diễn đạt|giao tiếp|văn hóa|dịch|nghĩa|ngữ|thuật ngữ|thành ngữ|biểu đạt|trao đổi|thảo luận|quan điểm|tư duy|suy nghĩ|hiểu|lý giải|thuyết phục|tranh luận|khái niệm|định nghĩa|ẩn dụ|tu từ|ngôn từ|giọng|ngữ cảnh|hàm ý|sắc thái|kính trọng|thẳng thắn|khéo léo|tế nhị|lễ độ|truyền thống|phong tục|văn minh'),
    2: (set('论辩证推析断结判逻辑反驳据质疑问误前提假设演绎归纳'),
        r'lập luận|luận điểm|luận cứ|phản bác|logic|suy luận|kết luận|chứng minh|chất vấn|giả thuyết|tiền đề|ngụy biện|biện chứng|phân tích|chặt chẽ|thuyết phục|tranh luận|đối lập|nhượng bộ|lập trường|chứng cứ|suy xét|đúng đắn|sai lầm|mâu thuẫn|bác bỏ'),
    3: (set('学教课习训育知识考试读研教材师课堂培养技能复习记忆方法'),
        r'giáo dục|học|dạy|giảng|khóa học|tri thức|kỹ năng|đào tạo|bồi dưỡng|trường|giáo viên|học sinh|kỳ thi|đánh giá|phương pháp|thói quen|tự học|tu nghiệp|nghiên cứu|đọc|ghi nhớ|thực hành|đổi mới|cải cách|lớp|giáo trình|bài giảng|ôn tập|kiến thức'),
    4: (set('心情性感动压焦抑孤独信任包容冲突家庭婚朋友态需求行为认知'),
        r'tâm lý|cảm xúc|tình cảm|tính cách|hành vi|quan hệ|tin tưởng|cô đơn|áp lực|lo lắng|tự trọng|động cơ|nhu cầu|thái độ|cảm nhận|bạn bè|gia đình|hôn nhân|xung đột|bao dung|tôn trọng|buồn|vui|sợ hãi|ghen|kiên cường|thích nghi|thấu hiểu|đồng cảm'),
    5: (set('媒体报道新闻舆论传播记者信息事实真相谣言广告平台网络公众评论调查采访发布标题流量信任'),
        r'truyền thông|báo chí|tin tức|dư luận|lan truyền|phóng viên|thông tin|sự thật|tin đồn|quảng cáo|nền tảng|mạng|công chúng|bình luận|điều tra|phỏng vấn|công bố|tiêu đề|lượt xem|niềm tin|uy tín|sự kiện|phát ngôn|nguồn tin'),
}

QUOTA = {1: 125, 2: 125, 3: 125, 4: 125, 5: 124}

# Filler must stay in the abstract/academic register: concrete or technical
# items are kept for later thematic lessons instead of being mixed in here.
CONCRETE = re.compile(
    r'quan tài|phép thuật|ma thuật|bên nam|bên nữ|thuốc|dược|đơn thuốc|nuôi|chăn nuôi|'
    r'năng lượng|thiết bị|vật liệu|xiếc|thi đấu|thể thao|hồi phục|phục hồi|tái phát|chu vi|'
    r'pháp luật|tòa án|phạm pháp|hợp pháp|chấp pháp|lập pháp|tư pháp|hành pháp|vũ khí|'
    r'quân sự|chiến tranh|bệnh viện|ung thư|phẫu thuật|thực phẩm|món ăn|nấu ăn|quần áo|'
    r'giày dép|nhà cửa|đồ đạc|xe cộ|tàu thuyền|máy bay|động vật|thực vật|trứng|thịt|rau|'
    r'hoa quả|kim loại|khoáng sản|dầu mỏ|than đá|điện lực|nhà máy|nông nghiệp|nông dân|'
    r'thủy sản|gia súc|gia cầm', re.I)

# Words that are valid HSK 7-9 items but off-field for the lessons of batch 1.
# They stay available for later lessons; they are only skipped as filler here.
BLACKLIST = set("""管家 行家 行情 内需 动感 独家 高压 雄性 阳性 阴性 引擎 遗体 真空 蒸发 支流 字体
采矿 采摘 招标 走私 遇难 原告 被告 报案 报仇 报酬 报答 报废 报复 报销 颁发 颁布
公墓 墓地 狐狸 鼻涕 冰雹 巴掌 芭蕾 磁带 唱片 猩猩 巡逻 延误 演戏 演技 演练 演示
演习 专辑 证券 质地 质朴 挑拨 挑动 挑衅 打听 打包 打发 打捞 打猎 打趣
修补 修长 修正 义工 赤字 辞退 过问 介意 进修 乐意 按说 别说 主义 资本主义 社会主义 惬意
巴结 摆设 剪辑 前辈 前程 前任 前台 前夕 前线 人质 收据 提拔 提名 提速 体质 生前
家境 家用 家政 家族 性感 作为2 一动不动""".split())


def norm(value):
    text = str(value).lower().replace('u:', 'ü').replace('v', 'ü')
    return re.sub(r'[^a-zü]', '', text)


def load_glosses():
    authored = {}
    for path in sorted(glob.glob(os.path.join(CONTENT, 'glosses', 'part-*.txt'))):
        with open(path, encoding='utf-8') as handle:
            for line in handle:
                if '|' not in line:
                    continue
                key, gloss = line.rstrip('\n').split('|', 1)
                if not key.startswith('@'):
                    authored[key] = gloss
    dictionary = {}
    with open(os.path.join(DATA, 'cvdict-vi-2024-tones-122523.json'), encoding='utf-8') as handle:
        for row in json.load(handle):
            dictionary.setdefault(row[1], row)
    return authored, dictionary


def gloss_of(record, authored, dictionary):
    if record['word'] in authored:
        return authored[record['word']]
    row = dictionary.get(record['word'])
    if row and norm(row[2]) == norm(record['pinyin']):
        return row[3].replace('· ', '').replace('；', '; ')
    return ''


def score(record, gloss, profile):
    chars, pattern = profile
    hits = sum(1 for char in record['word'] if char in chars)
    concepts = len(set(match.group(0).lower() for match in re.finditer(pattern, gloss, re.I)))
    return 3 * hits + 3 * concepts


def candidates(records, authored, dictionary, profile, minimum=3):
    rows = []
    for record in records:
        gloss = gloss_of(record, authored, dictionary)
        if not gloss:
            continue
        value = score(record, gloss, profile)
        if value >= minimum:
            rows.append((value, record, gloss))
    rows.sort(key=lambda item: (-item[0], len(item[1]['word']), item[1]['id']))
    return rows


def main():
    with open(os.path.join(DATA, 'hsk-3.0-cti-2026-12-05.json'), encoding='utf-8') as handle:
        snapshot = json.load(handle)
    records = [row for row in snapshot['records'] if row['levelName'] == '七-九级']
    authored, dictionary = load_glosses()
    with open(os.path.join(CONTENT, 'vocabulary-core.json'), encoding='utf-8') as handle:
        core = {int(key): value for key, value in json.load(handle)['lessons'].items()}
    by_id = {record['id']: record for record in records}

    reserved = {str(word_id) for item in core.values() for word_id in item['ids']}
    allocation, used = [], set()
    for number in sorted(core):
        chosen, seen = [], set()
        for word_id in core[number]['ids']:
            word_id = str(word_id)
            if word_id not in by_id:
                raise SystemExit(f'lesson {number}: core id {word_id} is not in the HSK 7-9 CTI set')
            if word_id in used:
                raise SystemExit(f'lesson {number}: core id {word_id} already used in an earlier lesson')
            if word_id not in seen:
                seen.add(word_id)
                chosen.append(word_id)
        pool = candidates(records, authored, dictionary, PROFILES[number])
        for _, record, _ in pool:
            if len(chosen) >= QUOTA[number]:
                break
            if record['id'] in used or record['id'] in seen or record['id'] in reserved:
                continue
            if len(record['word']) < 2 or record['word'] in BLACKLIST:
                continue
            if not any(char in PROFILES[number][0] for char in record['word']):
                continue
            if CONCRETE.search(gloss_of(record, authored, dictionary)):
                continue
            seen.add(record['id'])
            chosen.append(record['id'])
        if len(chosen) != QUOTA[number]:
            raise SystemExit(f'lesson {number}: only {len(chosen)} of {QUOTA[number]} words available')
        used.update(chosen)
        allocation.append({
            'lessonNumber': number,
            'count': len(chosen),
            'coreCount': len(core[number]['ids']),
            'rationale': core[number]['rationale'],
            'vocabularyIds': chosen,
        })
    with open(os.path.join(CONTENT, 'vocabulary-allocation.json'), 'w', encoding='utf-8') as handle:
        json.dump({'version': 'V43.0', 'notice': 'Core do BVT chọn thủ công; phần bổ trợ lấy từ cùng trường nghĩa của bài.', 'allocations': allocation}, handle, ensure_ascii=False, indent=1)
    print('allocated', sum(item['count'] for item in allocation), 'unique', len(used))


if __name__ == '__main__':
    main()
