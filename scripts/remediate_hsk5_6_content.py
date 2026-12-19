#!/usr/bin/env python3
"""One-time HSK 5-6 content repair. Preserves word and grammar allocations."""
import json
from pathlib import Path
from pypinyin import Style, lazy_pinyin

ROOT = Path(__file__).resolve().parents[1]

def py(text):
    if not text:
        return ""
    return " ".join(lazy_pinyin(str(text), style=Style.TONE,
                                neutral_tone_with_five=True,
                                errors=lambda chars: list(chars),
                                strict=False)).strip()

# Each tuple: issue, issue-VI, affected group, group-VI, evidence, evidence-VI,
# action, action-VI, risk, risk-VI, pilot, pilot-VI, theme.
T5_RAW = [
("算法偏差可能使部分使用者受到不公平对待","sai lệch thuật toán có thể khiến một số người dùng bị đối xử bất công","老年用户和语言能力较弱的用户","người lớn tuổi và người dùng có năng lực ngôn ngữ hạn chế","不同年龄群体的错误率与投诉记录","tỷ lệ lỗi và hồ sơ khiếu nại của các nhóm tuổi","公开关键决策标准并建立人工复核渠道","công khai tiêu chí quyết định và thiết lập kênh kiểm tra thủ công","个人信息泄露与自动化误判","rò rỉ thông tin cá nhân và phán đoán tự động sai lệch","公共咨询服务的辅助答复环节","khâu trả lời hỗ trợ trong dịch vụ tư vấn công","科技伦理、算法公平与公共责任"),
("城乡学校在师资、课程和数字资源方面存在的差距","chênh lệch giữa trường thành thị và nông thôn về giáo viên, chương trình và tài nguyên số","偏远地区学生及其家庭","học sinh vùng xa và gia đình các em","教师流动、课程开设和网络设备的连续数据","dữ liệu về biến động giáo viên, môn học và thiết bị mạng","优先补足薄弱学校的师资与数字课程资源","ưu tiên bổ sung giáo viên và tài nguyên học tập số cho trường khó khăn","资源投入集中在少数示范学校","nguồn lực chỉ tập trung vào một số trường làm điểm","师资短缺较明显的县区","các huyện có tình trạng thiếu giáo viên rõ rệt","教育公平、资源配置与机会保障"),
("旧城区改造如何兼顾居住安全与社区记忆","cách cải tạo khu phố cũ mà vẫn bảo đảm an toàn nhà ở và ký ức cộng đồng","长期居民、小商户与租房家庭","cư dân lâu năm, hộ kinh doanh nhỏ và gia đình thuê nhà","建筑安全评估、居民访谈和租金变化记录","đánh giá an toàn công trình, phỏng vấn cư dân và hồ sơ biến động tiền thuê","先修复公共设施，再分区推进街区更新","sửa hạ tầng công cộng trước rồi cải tạo khu phố theo từng khu vực","租金上涨导致原居民被迫迁出","giá thuê tăng khiến cư dân cũ buộc phải chuyển đi","保存历史建筑较集中的街区","khu phố tập trung nhiều công trình lịch sử cần bảo tồn","城市更新、社区记忆与居住权利"),
("极端天气下城市社区的适应能力不足","khả năng thích ứng còn hạn chế của cộng đồng đô thị khi thời tiết cực đoan","低洼地区居民、户外劳动者与行动不便者","người dân vùng trũng, lao động ngoài trời và người khó di chuyển","高温、降雨、停电及社区求助记录","hồ sơ nắng nóng, mưa lớn, mất điện và yêu cầu trợ giúp","完善预警、避险空间和邻里互助安排","hoàn thiện cảnh báo sớm, nơi tránh trú và phương án hỗ trợ lẫn nhau","预警信息无法及时传达到高风险住户","cảnh báo không đến kịp các hộ có nguy cơ cao","曾多次发生内涝的居民片区","khu dân cư từng nhiều lần xảy ra ngập úng","气候适应、社区韧性与风险预防"),
("媒体报道中的事实、推测与立场容易混在一起","sự thật, suy đoán và quan điểm trong tin tức dễ bị trộn lẫn","依赖社交平台获取消息的读者","độc giả dựa vào mạng xã hội để tiếp nhận tin tức","原始文件、采访记录和多家媒体的交叉核验结果","tài liệu gốc, ghi chép phỏng vấn và kết quả kiểm chứng chéo","发布前核对来源并标注尚未证实的内容","kiểm tra nguồn trước khi đăng và ghi rõ nội dung chưa được xác minh","未经证实的信息迅速扩散并损害当事人名誉","tin chưa xác minh lan truyền nhanh và làm tổn hại danh dự","涉及公共安全的突发新闻报道","tin khẩn cấp liên quan đến an toàn công cộng","媒体素养、事实核验与公共讨论"),
("绩效指标过于单一会削弱团队合作与员工信任","chỉ số hiệu suất quá đơn giản có thể làm suy yếu hợp tác và niềm tin","承担协作任务的一线员工与基层主管","nhân viên làm việc nhóm và quản lý tuyến đầu","团队交付质量、员工流动率和匿名反馈","chất lượng bàn giao nhóm, tỷ lệ nghỉ việc và phản hồi ẩn danh","把个人指标与团队成果、工作质量结合起来","kết hợp chỉ tiêu cá nhân với kết quả nhóm và chất lượng công việc","员工为了数字而牺牲质量或相互协作","nhân viên chạy theo con số mà hy sinh chất lượng hoặc hợp tác","需要跨部门合作的项目团队","nhóm dự án cần phối hợp giữa nhiều phòng ban","组织文化、绩效评估与员工福祉"),
("老龄化加快使基层医疗和照护服务承受压力","già hóa nhanh gây áp lực cho y tế cơ sở và dịch vụ chăm sóc","独居老人、慢性病患者及其照护者","người cao tuổi sống một mình, bệnh nhân mạn tính và người chăm sóc","社区就诊量、照护时数和服务等待时间","lượt khám cộng đồng, giờ chăm sóc và thời gian chờ dịch vụ","整合社区医疗、上门照护和家庭支持资源","kết nối y tế cộng đồng, chăm sóc tại nhà và hỗ trợ gia đình","基层服务不足导致家庭照护负担过重","dịch vụ cơ sở thiếu hụt khiến gánh nặng dồn lên gia đình","高龄人口比例较高的社区","cộng đồng có tỷ lệ người cao tuổi cao","人口变化、公共服务与代际支持"),
("消费者难以判断商品的环境成本与供应链责任","người tiêu dùng khó đánh giá chi phí môi trường và trách nhiệm chuỗi cung ứng","价格敏感的家庭与关注环境的消费者","gia đình nhạy cảm về giá và người tiêu dùng quan tâm môi trường","产品生命周期、包装材料和供应商审查资料","dữ liệu vòng đời sản phẩm, bao bì và hồ sơ kiểm tra nhà cung cấp","提供可比较的环境信息并减少不必要包装","cung cấp thông tin môi trường có thể so sánh và giảm bao bì thừa","绿色标签缺乏统一标准而造成误导","nhãn xanh thiếu chuẩn thống nhất và gây hiểu lầm","包装使用量较大的日常消费品","mặt hàng tiêu dùng sử dụng nhiều bao bì","可持续消费、供应链与环境信息"),
("传统技艺在商业开发中面临传承与真实性的平衡","nghề truyền thống phải cân bằng bảo tồn và khai thác thương mại","传承人、青年学徒与当地社区","nghệ nhân, học viên trẻ và cộng đồng địa phương","技艺传承记录、学徒培养情况和社区意见","hồ sơ truyền nghề, đào tạo học viên và ý kiến cộng đồng","让传承人参与设计并建立合理收益分配","để nghệ nhân tham gia thiết kế và chia sẻ lợi ích hợp lý","过度商业化使技艺只剩外在形式","thương mại hóa quá mức khiến nghề chỉ còn hình thức","仍有稳定传承群体的传统工艺项目","dự án nghề truyền thống còn cộng đồng truyền nghề ổn định","文化遗产、活态传承与社区参与"),
("科研成果转化为公众能理解的信息并不容易","khó chuyển kết quả nghiên cứu thành thông tin công chúng dễ hiểu","非专业读者、教师与基层决策者","độc giả không chuyên, giáo viên và người quyết định ở cơ sở","同行评审结果、研究限制和可重复实验资料","phản biện học thuật, giới hạn nghiên cứu và dữ liệu có thể lặp lại","用通俗语言解释发现并公开研究限制","giải thích phát hiện bằng ngôn ngữ dễ hiểu và công khai giới hạn","为了吸引关注而夸大研究结论","phóng đại kết luận nghiên cứu để thu hút chú ý","与公共健康或教育相关的研究成果","nghiên cứu liên quan đến sức khỏe cộng đồng hoặc giáo dục","科学传播、证据边界与公众理解"),
("网络社区在意见分歧时容易出现标签化和情绪对立","cộng đồng mạng dễ gán nhãn và đối đầu cảm xúc khi bất đồng","青少年用户与容易受到网络攻击的参与者","người dùng vị thành niên và người dễ bị công kích trên mạng","内容审核记录、用户申诉和讨论参与数据","hồ sơ kiểm duyệt, khiếu nại và dữ liệu tham gia thảo luận","完善社区规则并提供透明申诉和复核机制","hoàn thiện quy tắc và cơ chế khiếu nại, xem xét minh bạch","推荐机制不断放大极端观点","cơ chế đề xuất liên tục khuếch đại quan điểm cực đoan","公共议题讨论较活跃的线上社区","cộng đồng trực tuyến thường thảo luận vấn đề công","网络社区、平台规则与公共对话"),
("人口迁移后公共服务与新居民需求之间出现衔接困难","dịch vụ công khó kết nối với nhu cầu cư dân mới sau di chuyển","流动劳动者、随迁子女与新迁入家庭","lao động di cư, con em đi theo cha mẹ và hộ mới chuyển đến","居住登记、入学申请和基层服务覆盖情况","đăng ký cư trú, hồ sơ nhập học và mức bao phủ dịch vụ","简化跨地区手续并加强社区信息支持","đơn giản thủ tục liên vùng và tăng hỗ trợ thông tin cộng đồng","手续复杂使部分家庭无法及时获得服务","thủ tục phức tạp khiến một số gia đình khó tiếp cận dịch vụ","人口流入较快的城市新区","khu đô thị mới có tốc độ nhập cư nhanh","人口流动、身份认同与社会融入"),
("突发事件中风险信息不一致会影响公众判断和行动","thông tin rủi ro thiếu nhất quán khi khẩn cấp ảnh hưởng đến quyết định","信息渠道有限的居民与一线救援人员","người dân ít kênh thông tin và lực lượng cứu hộ tuyến đầu","预警发布时间、信息更正记录和现场反馈","thời điểm cảnh báo, hồ sơ đính chính và phản hồi hiện trường","统一信息发布口径并明确更新频率","thống nhất đầu mối phát tin và xác định tần suất cập nhật","谣言与未经核实的消息造成不必要恐慌","tin đồn và tin chưa kiểm chứng gây hoang mang","需要多部门共同响应的社区演练","diễn tập cộng đồng cần nhiều cơ quan phối hợp","风险沟通、危机应对与信息协同"),
("个人长期目标常因短期压力和资源变化而难以坚持","mục tiêu dài hạn khó duy trì do áp lực trước mắt và biến động nguồn lực","承担家庭照护责任的青年与中年劳动者","người lao động trẻ và trung niên gánh trách nhiệm chăm sóc gia đình","阶段性时间安排、收支变化和目标完成记录","kế hoạch thời gian, biến động thu chi và hồ sơ hoàn thành mục tiêu","把长期目标分解为可调整的阶段计划","chia mục tiêu dài hạn thành kế hoạch theo giai đoạn có thể điều chỉnh","计划过于僵化而无法应对突发变化","kế hoạch quá cứng nhắc nên không ứng phó được biến động","需要兼顾学习、工作与家庭的个人计划","kế hoạch cá nhân cân bằng học tập, công việc và gia đình","个人发展、资源规划与长期选择"),
("不同群体对公共方案的价值排序和风险判断存在分歧","các nhóm bất đồng về ưu tiên giá trị và đánh giá rủi ro của phương án công","受方案影响但参与渠道有限的居民","người dân chịu ảnh hưởng nhưng ít kênh tham gia","公开意见、利益影响评估和方案修订记录","ý kiến công khai, đánh giá tác động và hồ sơ sửa phương án","建立协商程序并公开说明取舍依据","thiết lập tham vấn và công khai căn cứ lựa chọn","协商过程流于形式而加深群体不信任","tham vấn hình thức làm tăng sự thiếu tin tưởng","涉及多个社区共同利益的公共项目","dự án công ảnh hưởng nhiều cộng đồng","公共协商、利益协调与社会共识"),
]
K5 = ["issue","issue_vi","group","group_vi","evidence","evidence_vi","action","action_vi","risk","risk_vi","pilot","pilot_vi","theme"]
T5 = [dict(zip(K5, x)) for x in T5_RAW]

# HSK 6 is an independently framed, more analytical syllabus rather than HSK 5 titles with suffixes.
T6_RAW = [
("算法偏差与公共问责","Sai lệch thuật toán và trách nhiệm giải trình công","算法治理、公共问责与基本权利","自动化决策中的偏差如何被识别、解释并纠正","sai lệch trong quyết định tự động được nhận diện, giải thích và sửa ra sao","缺少数字服务渠道的老年人与残障人士","người cao tuổi và người khuyết tật thiếu kênh dịch vụ số","分群体错误率、模型变更记录和申诉处理数据","tỷ lệ lỗi theo nhóm, lịch sử thay đổi mô hình và dữ liệu khiếu nại","独立算法审查与人工申诉","kiểm toán thuật toán độc lập và khiếu nại có người xem xét","高风险决定缺乏人工复核","quyết định rủi ro cao thiếu bước con người kiểm tra","责任主体分散且审计资料并不完整","chủ thể chịu trách nhiệm phân tán và hồ sơ kiểm toán chưa đầy đủ","技术效率与基本权利之间的取舍","đánh đổi giữa hiệu suất công nghệ và quyền cơ bản","整体准确率","tỷ lệ chính xác tổng thể","独立审计和人工复核是否落实","việc kiểm toán độc lập và con người rà soát có được thực hiện"),
("教育资源配置与区域均衡","Phân bổ nguồn lực giáo dục và cân bằng vùng miền","教育财政、区域均衡与机会正义","有限教育经费如何在地区、学校和学生群体之间分配","cách phân bổ ngân sách giáo dục hữu hạn giữa địa phương, trường và nhóm học sinh","偏远地区学生及需要额外支持的学习者","học sinh vùng xa và người học cần hỗ trợ bổ sung","生均经费、教师稳定率、课程可及性和学习进步数据","kinh phí mỗi học sinh, độ ổn định giáo viên, khả năng tiếp cận môn học và tiến bộ","按需求分配经费并建立跨地区师资支持","phân bổ kinh phí theo nhu cầu và hỗ trợ giáo viên liên vùng","资源配置规则忽略小规模学校的实际成本","quy tắc phân bổ bỏ qua chi phí thực tế của trường nhỏ","地方财政能力、师资流动与基础设施差异","năng lực ngân sách, biến động giáo viên và chênh lệch hạ tầng","资源集中带来的规模效益与地区机会平等","hiệu quả quy mô do tập trung nguồn lực và bình đẳng vùng miền","地区平均升学率","tỷ lệ học tiếp trung bình của địa phương","学校需求权重和拨款结果能否公开复核","trọng số nhu cầu và kết quả phân bổ có công khai, kiểm tra được"),
("历史街区更新中的权利协调","Điều hòa quyền lợi trong cải tạo khu phố lịch sử","城市治理、文化保护与居住权","历史风貌保护与改善居民居住条件如何同步推进","cách đồng thời bảo tồn diện mạo lịch sử và cải thiện điều kiện sống","长期居民、租户和小型地方经营者","cư dân lâu năm, người thuê nhà và hộ kinh doanh nhỏ","建筑价值评估、居民迁移数据和租金变化","đánh giá giá trị công trình, dữ liệu di dời và biến động tiền thuê","分阶段修缮并设置居民安置与租金监测机制","tu bổ theo giai đoạn, bố trí chỗ ở và theo dõi tiền thuê","更新收益上升而原社区却失去居住能力","giá trị cải tạo tăng nhưng cộng đồng cũ mất khả năng tiếp tục sinh sống","产权关系复杂且改造成本由不同主体承担","quan hệ sở hữu phức tạp và chi phí do nhiều chủ thể gánh","文化保护要求与城市土地开发收益","yêu cầu bảo tồn và lợi ích phát triển đất đô thị","新增商业面积","diện tích thương mại mới","居民安置和租金变化是否纳入评估","việc bố trí cư dân và biến động tiền thuê có được đánh giá"),
("气候韧性与基础设施治理","Khả năng chống chịu khí hậu và quản trị hạ tầng","气候治理、基础设施韧性与风险分担","基础设施投资如何降低极端气候对脆弱地区的系统性影响","cách đầu tư hạ tầng giảm tác động khí hậu cực đoan lên vùng dễ tổn thương","低洼社区、户外劳动者与关键公共服务使用者","cộng đồng vùng trũng, lao động ngoài trời và người dùng dịch vụ thiết yếu","气候情景、基础设施脆弱性评估和服务中断记录","kịch bản khí hậu, đánh giá hạ tầng dễ tổn thương và hồ sơ gián đoạn dịch vụ","跨部门风险地图与关键节点加固","bản đồ rủi ro liên ngành và gia cố nút hạ tầng trọng yếu","工程标准未能覆盖复合型极端事件","tiêu chuẩn công trình không bao quát các sự kiện cực đoan kép","风险跨区域但财政责任按行政边界划分","rủi ro vượt ranh giới vùng nhưng ngân sách chia theo địa giới","前期防灾投入与灾后恢复支出的优先次序","ưu tiên đầu tư phòng ngừa hay chi phí phục hồi sau thiên tai","年度平均损失","thiệt hại trung bình hằng năm","跨区域风险数据和维护责任是否明确","dữ liệu rủi ro liên vùng và trách nhiệm bảo trì có rõ ràng"),
("新闻框架与证据边界","Khung diễn giải tin tức và giới hạn bằng chứng","新闻伦理、信息验证与认知偏差","报道框架如何影响公众对同一事件的因果判断","cách khung đưa tin ảnh hưởng nhận định nhân quả của công chúng","缺乏专业背景但需要据此作决定的读者","độc giả thiếu chuyên môn nhưng cần dựa vào tin tức để quyết định","原始材料、采访来源和更正记录","tài liệu gốc, nguồn phỏng vấn và hồ sơ đính chính","公开证据链并区分事实、推断与评论","công khai chuỗi bằng chứng, phân biệt sự thật, suy luận và bình luận","选择性呈现证据导致公众形成错误归因","trình bày bằng chứng có chọn lọc khiến công chúng quy kết sai","消息来源不对称且更正信息难以获得同等传播","nguồn tin bất cân xứng và đính chính khó lan truyền tương đương","快速发布与充分核实之间的张力","mâu thuẫn giữa tốc độ đăng và xác minh đầy đủ","点击量与传播速度","lượt nhấp và tốc độ lan truyền","来源核验和更正记录是否完整公开","việc xác minh nguồn và hồ sơ đính chính có được công bố đầy đủ"),
("绩效制度与组织信任","Chế độ hiệu suất và niềm tin tổ chức","组织治理、劳动关系与绩效问责","绩效制度如何避免把复杂协作简化为单一数字","cách hệ thống hiệu suất tránh giản lược hợp tác phức tạp thành một con số","跨部门员工、基层管理者与承担隐性劳动的人","nhân viên liên phòng ban, quản lý tuyến đầu và người làm công việc khó thấy","项目交付记录、客户反馈和人员流动趋势","hồ sơ bàn giao dự án, phản hồi khách hàng và biến động nhân sự","引入团队结果、工作质量和员工反馈的复合评价","đánh giá tổng hợp kết quả nhóm, chất lượng và phản hồi nhân viên","指标竞争诱发隐瞒问题与部门间推诿","cạnh tranh chỉ số gây che giấu vấn đề và đùn đẩy","部门目标相互依赖而评价周期却彼此分离","mục tiêu phòng ban phụ thuộc nhau nhưng chu kỳ đánh giá tách rời","可量化目标与专业判断之间的平衡","cân bằng mục tiêu định lượng và đánh giá chuyên môn","个人短期产出","sản lượng cá nhân ngắn hạn","团队质量和隐性劳动是否被纳入指标","chất lượng nhóm và lao động khó thấy có được đưa vào chỉ số"),
("老龄化社会的照护体系","Hệ thống chăm sóc trong xã hội già hóa","人口结构、长期照护与财政可持续性","长期照护责任如何在家庭、社区与公共财政之间分担","cách chia sẻ trách nhiệm chăm sóc dài hạn giữa gia đình, cộng đồng và ngân sách công","失能老人、低收入照护家庭与基层护理人员","người cao tuổi mất khả năng tự chăm sóc, gia đình thu nhập thấp và nhân viên chăm sóc","照护需求调查、护理人员供给和家庭负担数据","khảo sát nhu cầu, nguồn cung nhân lực và gánh nặng gia đình","整合社区护理、喘息服务和长期照护评估","kết nối chăm sóc cộng đồng, dịch vụ nghỉ thay và đánh giá chăm sóc dài hạn","公共服务缺口转化为家庭成员的无偿劳动","thiếu hụt dịch vụ công biến thành lao động không lương của gia đình","专业护理人员不足且需求持续增长","thiếu nhân viên chuyên môn trong khi nhu cầu tăng","家庭照护传统与专业公共服务的责任边界","ranh giới trách nhiệm giữa chăm sóc gia đình và dịch vụ công chuyên nghiệp","机构床位数量","số giường tại cơ sở chăm sóc","照护负担和服务等待时间是否被持续追踪","gánh nặng chăm sóc và thời gian chờ có được theo dõi"),
("供应链碳责任与消费透明度","Trách nhiệm carbon chuỗi cung ứng và minh bạch tiêu dùng","绿色转型、供应链治理与消费者权利","企业环境责任如何沿供应链追踪并向消费者说明","cách truy xuất trách nhiệm môi trường dọc chuỗi cung ứng và giải thích cho người tiêu dùng","小型供应商、价格敏感消费者与受污染影响的社区","nhà cung cấp nhỏ, người nhạy cảm về giá và cộng đồng chịu ô nhiễm","生命周期评估、供应商审计和排放边界说明","đánh giá vòng đời, kiểm toán nhà cung cấp và ranh giới phát thải","统一披露口径并为小型供应商提供核算支持","thống nhất cách công bố và hỗ trợ nhà cung cấp nhỏ hạch toán","企业把高排放环节转移到披露范围之外","doanh nghiệp chuyển khâu phát thải cao ra ngoài phạm vi công bố","供应链层级复杂且中小企业缺少核算能力","chuỗi cung ứng phức tạp và doanh nghiệp nhỏ thiếu năng lực hạch toán","低价商品的即时利益与环境成本的长期承担","lợi ích tức thời của hàng giá thấp và chi phí môi trường dài hạn","单件产品的标示排放量","phát thải ghi nhãn trên mỗi sản phẩm","供应链边界和第三方审计是否可信","ranh giới chuỗi cung ứng và kiểm toán bên thứ ba có đáng tin"),
("非遗传承与商业化边界","Di sản phi vật thể và giới hạn thương mại hóa","文化政策、知识传承与社区收益","传统技艺商业开发后如何维持知识传承和社区控制权","cách duy trì truyền nghề và quyền kiểm soát cộng đồng sau khai thác thương mại","技艺传承人、青年学徒与当地居民","nghệ nhân, học viên trẻ và cư dân địa phương","传承谱系、学徒培养记录和社区授权文件","phả hệ truyền nghề, hồ sơ học viên và văn bản đồng thuận cộng đồng","建立社区参与的授权、收益分配与传承评估机制","cơ chế cấp phép, chia sẻ lợi ích và đánh giá truyền nghề có cộng đồng tham gia","商业品牌获利而传承群体失去议价能力","thương hiệu thu lợi trong khi cộng đồng truyền nghề mất quyền thương lượng","知识产权规则难以覆盖集体知识和代际传承","sở hữu trí tuệ khó bao quát tri thức tập thể và truyền nghề liên thế hệ","扩大市场规模与保持文化实践完整性","mở rộng thị trường và giữ tính toàn vẹn văn hóa","产品销售额","doanh thu sản phẩm","社区是否保有授权权和收益分配权","cộng đồng có giữ quyền cấp phép và chia sẻ lợi ích"),
("科研传播中的不确定性","Tính bất định trong truyền thông khoa học","科学治理、证据等级与公众沟通","如何向公众解释研究发现的适用范围和不确定性","cách giải thích phạm vi áp dụng và tính bất định của phát hiện nghiên cứu","非专业读者、教师与公共决策人员","độc giả không chuyên, giáo viên và người quyết định công","研究设计、同行评审意见和数据可重复性说明","thiết kế nghiên cứu, phản biện học thuật và khả năng tái lập dữ liệu","同步发布通俗说明、研究限制和可重复资料","đồng thời công bố giải thích dễ hiểu, giới hạn và dữ liệu có thể lặp lại","相关性被误读为因果关系并形成错误判断","tương quan bị hiểu nhầm thành nhân quả và tạo nhận định sai","研究结论受样本、方法和时间范围限制","kết luận bị giới hạn bởi mẫu, phương pháp và thời gian","简化表达的可理解性与科学结论的准确性","tính dễ hiểu của diễn đạt đơn giản và độ chính xác khoa học","标题中的确定性措辞","cách thể hiện mức độ chắc chắn trong tiêu đề","研究限制和不确定性是否同步呈现","giới hạn và bất định nghiên cứu có được trình bày cùng"),
("平台算法与公共空间治理","Thuật toán nền tảng và quản trị không gian công","平台治理、信息多样性与公共参与","推荐系统如何影响公共议题的可见度和讨论边界","cách hệ thống đề xuất ảnh hưởng hiển thị vấn đề công và ranh giới thảo luận","少数意见表达者、青少年与信息来源单一的用户","người có ý kiến thiểu số, thanh thiếu niên và người dùng ít nguồn tin","内容曝光分布、用户申诉和推荐结果审计","phân bố lượt hiển thị, khiếu nại và kiểm toán đề xuất","评估推荐透明度并提供非个性化信息入口","đánh giá minh bạch đề xuất và cung cấp lối vào thông tin không cá nhân hóa","同质化推荐加剧群体隔离与错误信息传播","đề xuất đồng nhất làm tăng cô lập nhóm và tin sai","商业激励与公共讨论质量并不总是一致","động lực thương mại không luôn thống nhất với chất lượng thảo luận công","个性化推荐体验与公共信息多样性","trải nghiệm cá nhân hóa và đa dạng thông tin công","用户停留时长","thời gian ở lại nền tảng","曝光分布和申诉数据能否接受独立审计","phân bố hiển thị và dữ liệu khiếu nại có được kiểm toán độc lập"),
("跨境流动与社会融入机制","Di chuyển xuyên biên giới và cơ chế hòa nhập","人口流动、社会政策与权利可及性","跨地区身份和资格如何衔接到教育、医疗与劳动服务","cách kết nối tư cách liên vùng với dịch vụ giáo dục, y tế và lao động","跨境劳动者、随迁家庭和缺少正式文件的人","lao động xuyên biên giới, gia đình di chuyển theo và người thiếu giấy tờ","服务申请去向、等待时长和资格拒绝原因","nơi tiếp nhận hồ sơ, thời gian chờ và lý do từ chối","建立跨地区信息核验与基本服务转介机制","cơ chế xác minh thông tin liên vùng và chuyển tiếp dịch vụ cơ bản","文件衔接失败使弱势家庭长期处于服务空档","kết nối giấy tờ thất bại khiến gia đình yếu thế bị bỏ trống dịch vụ","登记标准、数据系统和服务资格并不兼容","tiêu chuẩn đăng ký, dữ liệu và điều kiện dịch vụ chưa tương thích","行政核验要求与基本公共服务可及性","yêu cầu xác minh và khả năng tiếp cận dịch vụ cơ bản","手续办结数量","số hồ sơ hoàn tất","服务拒绝原因和等待时间是否透明","lý do từ chối và thời gian chờ có minh bạch"),
("复合风险下的危机协同","Phối hợp khủng hoảng trước rủi ro kép","危机治理、跨部门协作与公共信任","多种风险同时发生时如何确定指挥权和资源优先顺序","cách xác định quyền chỉ huy và ưu tiên nguồn lực khi nhiều rủi ro cùng xảy ra","风险交叠区域居民与一线应急人员","cư dân vùng rủi ro chồng lấn và lực lượng ứng phó tuyến đầu","演练评估、资源调度记录和现场信息更新时间","đánh giá diễn tập, hồ sơ điều phối và thời điểm cập nhật hiện trường","预先约定联合指挥规则并共享态势信息","thỏa thuận quy tắc chỉ huy phối hợp và chia sẻ tình hình","信息版本不一致造成响应延误或重复调度","thông tin không nhất quán gây chậm ứng phó hoặc điều phối trùng","部门权限重叠且现场信息变化很快","thẩm quyền chồng lấn và thông tin hiện trường thay đổi nhanh","统一指挥效率与地方信息及时性","hiệu quả chỉ huy thống nhất và tính kịp thời thông tin địa phương","单项任务完成速度","tốc độ hoàn thành nhiệm vụ đơn lẻ","联合演练和信息更新时间是否定期评估","diễn tập phối hợp và thời điểm cập nhật có được đánh giá"),
("代际公平与公共资源配置","Công bằng liên thế hệ và phân bổ nguồn lực công","代际正义、财政选择与长期公共投资","当前公共支出如何兼顾当代需求与未来世代承担的成本","cách chi tiêu hiện tại cân bằng nhu cầu hôm nay và chi phí thế hệ sau","年轻家庭、未来纳税人与依赖公共服务的老人","gia đình trẻ, người nộp thuế tương lai và người cao tuổi phụ thuộc dịch vụ công","人口预测、资产维护成本和长期财政承诺","dự báo dân số, chi phí bảo trì và cam kết tài khóa dài hạn","公开代际影响评估并设置长期预算情景","công khai đánh giá liên thế hệ và lập kịch bản ngân sách dài hạn","短期项目挤压必要维护与未来公共投资","dự án ngắn hạn lấn át bảo trì cần thiết và đầu tư tương lai","政治决策周期短于基础设施和人口变化周期","chu kỳ chính trị ngắn hơn chu kỳ biến đổi hạ tầng và dân số","即时福利改善与长期财政责任","cải thiện phúc lợi tức thời và trách nhiệm tài chính dài hạn","本年度预算执行率","tỷ lệ thực hiện ngân sách năm nay","代际成本和维护承诺是否纳入预算情景","chi phí liên thế hệ và cam kết bảo trì có được tính vào kịch bản ngân sách"),
("多元价值冲突与协商机制","Xung đột đa giá trị và cơ chế tham vấn","公共决策、利益协调与程序正当性","价值立场不同的群体如何在取舍中形成可接受方案","cách các nhóm khác giá trị hình thành phương án có thể chấp nhận khi phải đánh đổi","承担政策成本但缺乏正式表达渠道的社区成员","thành viên cộng đồng gánh chi phí chính sách nhưng thiếu kênh phát biểu","参与者意见、利益分布和方案修改轨迹","ý kiến người tham gia, phân bổ lợi ích và dấu vết sửa phương án","采用分阶段协商、影响评估和独立申诉程序","tham vấn theo giai đoạn, đánh giá tác động và khiếu nại độc lập","程序表面开放却无法改变既定决策","quy trình bề ngoài cởi mở nhưng không thay đổi được quyết định định sẵn","各方掌握的信息和谈判资源并不对等","thông tin và nguồn lực đàm phán giữa các bên không ngang nhau","多数决策效率与少数群体权利保障","hiệu quả quyết định đa số và bảo đảm quyền thiểu số","表决通过比例","tỷ lệ thông qua biểu quyết","少数意见和方案修改理由是否留下记录","ý kiến thiểu số và lý do sửa đổi có được lưu hồ sơ"),
]
K6 = ["title","vi","theme","issue","issue_vi","group","group_vi","evidence","evidence_vi","measure","measure_vi","risk","risk_vi","constraint","constraint_vi","debate","debate_vi","metric","metric_vi","audit"]
T6 = [dict(zip(K6, x)) for x in T6_RAW]

def rotated(correct, wrong, index):
    values = list(wrong[:2])
    values.insert(index, correct)
    return values

def replace_strings(value, old_title, new_title, old_vi, new_vi):
    if isinstance(value, str):
        return value.replace(old_title, new_title).replace(old_vi, new_vi)
    if isinstance(value, list):
        return [replace_strings(x, old_title, new_title, old_vi, new_vi) for x in value]
    if isinstance(value, dict):
        return {k: replace_strings(v, old_title, new_title, old_vi, new_vi) for k, v in value.items()}
    return value

def dialogues(t, title, vi_title, level):
    if level == 5:
        rows = [
          ("主持人",f"围绕《{title}》，当前最值得解决的具体问题是什么？",f"Xoay quanh “{vi_title}”, vấn đề cụ thể nào cần được giải quyết trước tiên?"),
          ("研究员",f"关键在于{t['issue']}，而且不能忽视{t['group']}的实际需要。",f"Điểm mấu chốt là {t['issue_vi']}; đồng thời phải tính đến nhu cầu thực tế của {t['group_vi']}."),
          ("主持人",f"要判断方案是否有效，还得核对{t['evidence']}，不能只凭印象。",f"Để đánh giá phương án có hiệu quả hay không, cần kiểm chứng {t['evidence_vi']}, chứ không thể chỉ dựa vào cảm tính."),
          ("记者",f"有人主张{t['action']}，但也有人担心{t['risk']}。",f"Có ý kiến đề xuất {t['action_vi']}, nhưng cũng có người lo ngại {t['risk_vi']}."),
          ("专家",f"可以先在{t['pilot']}开展小规模试行，再比较成本与效果。",f"Có thể thí điểm tại {t['pilot_vi']} với quy mô nhỏ trước, rồi so sánh chi phí và hiệu quả."),
          ("记者",f"试行后应邀请{t['group']}参与评估，并根据反馈修正措施。",f"Sau đợt thí điểm, nên mời {t['group_vi']} tham gia đánh giá và điều chỉnh biện pháp theo phản hồi."),
          ("主持人","怎样避免这项工作只停留在口号层面？","Làm thế nào để công việc này không chỉ dừng lại ở khẩu hiệu?"),
          ("研究员",f"应公开执行步骤、时间表和责任分工，同时说明{t['evidence']}如何使用。",f"Cần công khai các bước, thời gian và phân công trách nhiệm, đồng thời giải thích cách sử dụng {t['evidence_vi']}."),
          ("主持人","最终既要检查近期成效，也要追踪长期变化。","Cuối cùng, cần kiểm tra kết quả trước mắt lẫn những thay đổi dài hạn。"),
        ]
        labels = ["问题界定与证据核验","试行安排与群体参与","执行公开与长期评估"]
    else:
        rows = [
          ("政策研究员",f"有关《{title}》的争论，表面上围绕{t['debate']}，实质上涉及{t['issue']}。",f"Tranh luận về “{vi_title}” bề ngoài xoay quanh {t['debate_vi']}, nhưng thực chất liên quan đến {t['issue_vi']}."),
          ("调查记者",f"若仅以{t['metric']}衡量成效，{t['group']}的处境就可能被平均数据遮蔽。",f"Nếu chỉ dùng {t['metric_vi']} để đo hiệu quả, hoàn cảnh của {t['group_vi']} có thể bị che khuất bởi số liệu trung bình."),
          ("政策研究员",f"因此，评估时必须结合{t['evidence']}，并交代资料来源及其局限。",f"Vì vậy, đánh giá phải kết hợp {t['evidence_vi']} và nêu rõ nguồn dữ liệu cùng giới hạn của chúng."),
          ("调查记者",f"这项安排真正困难的地方，不在目标本身，而在{t['constraint']}。",f"Khó khăn thực sự không nằm ở mục tiêu, mà ở {t['constraint_vi']}."),
          ("政策研究员",f"即使出现{t['risk']}，也不能因此取消对{t['group']}的基本保障。",f"Ngay cả khi xuất hiện tình trạng {t['risk_vi']}, cũng không thể vì thế mà xóa bỏ bảo đảm cơ bản dành cho {t['group_vi']}."),
          ("调查记者","更稳妥的做法，是明确主管单位、申诉渠道与复查周期。","Cách làm thận trọng hơn là xác định cơ quan chịu trách nhiệm, kênh khiếu nại và chu kỳ rà soát."),
          ("政策研究员",f"执行阶段应把{t['measure']}与{t['evidence']}结合，定期公布可复核的结果。",f"Khi thực hiện, cần kết hợp {t['measure_vi']} với {t['evidence_vi']} và định kỳ công bố kết quả có thể kiểm tra lại."),
          ("调查记者","如果新资料显示原方案造成偏差，就应及时修订并追究相应责任。","Nếu dữ liệu mới cho thấy phương án gây sai lệch, cần kịp thời sửa đổi và xác định trách nhiệm tương ứng."),
          ("政策研究员","只有兼顾程序正当性和长期效果，制度才能持续获得信任。","Chỉ khi cân bằng tính chính đáng của quy trình với hiệu quả dài hạn, thể chế mới duy trì được niềm tin."),
        ]
        labels = ["争议结构与证据边界","制度约束与权利保障","执行评估与责任追踪"]
    result = []
    for d in range(3):
        lines = []
        for speaker, zh, vi in rows[d*3:d*3+3]:
            lines.append([speaker,zh,py(zh),vi,py(speaker),""])
        result.append({"title":labels[d],"titlePinyin":py(labels[d]),"lines":lines})
    return result

def hsk5_quiz(t, title, lesson_index):
    specs = [
      (f"围绕《{title}》，本课首先要求明确什么？","先界定问题范围，并确认受影响群体",["先确定宣传口号，再寻找支持材料","只比较短期费用，不分析背景"],"具体问题和受影响群体是形成可行方案的前提。"),
      (f"为什么必须核对{t['evidence']}？","用可核验资料区分事实、推测和个人立场",["资料越多就越不需要核实来源","只选择支持原有看法的数据即可"],"核验资料来源和适用范围，才能避免把推测当成事实。"),
      (f"设计方案时，怎样回应{t['group']}的实际需要？","让相关群体参与讨论，并根据反馈调整方案",["由单一部门代替所有群体作决定","只考虑最容易量化的需求"],"让受影响群体参与，有助于发现统计数据未呈现的困难。"),
      (f"针对{t['risk']}，较稳妥的实施方式是什么？","先小规模试行，同时记录风险、成本和效果",["不设检查机制，直接全面推广","出现问题后再决定是否收集资料"],"分阶段试行并持续记录，能够及时发现风险并修正措施。"),
      (f"评价《{title}》的方案时，哪项标准最全面？","综合考察证据质量、公平性、执行成本与长期影响",["只看短期完成数量","只看方案是否容易宣传"],"完整评价需要兼顾证据、公平、成本和长期结果。"),
    ]
    result=[]
    for q,(question,correct,wrong,why) in enumerate(specs):
        answer=(lesson_index*5+q)%3
        result.append([question,rotated(correct,wrong,answer),answer,why])
    return result

def main():
    for level in (5,6):
        path=ROOT/f"data/hsk{level}-course-lessons.json"
        data=json.loads(path.read_text(encoding="utf-8"))
        lessons=data["lessons"]
        topics=T5 if level==5 else T6
        expected=1600 if level==5 else 1800
        if len(lessons)!=15 or data.get("totalVocabulary")!=expected:
            raise SystemExit(f"HSK{level}: unexpected course dimensions")
        if sum(len(x.get("words",[])) for x in lessons)!=expected or sum(len(x.get("grammar",[])) for x in lessons)!=75:
            raise SystemExit(f"HSK{level}: vocabulary or grammar allocation changed")
        for i,lesson in enumerate(lessons):
            t=topics[i]
            old_title=lesson.get("title","")
            old_vi=lesson.get("vi","")
            if level==5:
                title=old_title
                vi_title=old_vi
                lesson["theme"]=t["theme"]
                goals=[
                  f"能够界定{t['issue']}，并概括其对{t['group']}造成的主要影响。",
                  f"能够运用因果、转折和条件表达，说明{t['risk']}形成的原因。",
                  f"能够比较{t['action']}与其他方案的成本、证据及可行性。",
                  f"能够结合{t['evidence']}提出分阶段建议，并说明评估标准。",
                ]
            else:
                title=t["title"]
                vi_title=t["vi"]
                lesson=replace_strings(lesson,old_title,title,old_vi,vi_title)
                lesson["title"]=title
                lesson["vi"]=vi_title
                lesson["theme"]=t["theme"]
                lesson["titlePinyin"]=py(title)
                goals=[
                  f"能够从制度与利益分配角度分析{t['issue']}，识别争议背后的隐含前提。",
                  f"能够评估{t['evidence']}的来源、代表性、可复核性及统计局限。",
                  f"能够比较{t['measure']}在不同情境下的效果，并说明{t['constraint']}。",
                  f"能够针对{t['risk']}设计申诉、审查和责任追踪机制。",
                  f"能够综合不同立场，为{t['group']}提出兼顾程序正当性与长期效果的政策建议。",
                ]
            lesson["goals"]=goals
            lesson["goalsPinyin"]=[py(x) for x in goals]
            lesson["titlePinyin"]=py(title)
            lesson["dialogues"]=dialogues(t,title,vi_title,level)

            if level==5:
                reading_zh=(
                  f"讨论《{title}》时，首先要界定{t['issue']}，并说明{t['group']}会受到哪些影响。"
                  f"过去，人们常凭直觉判断问题；如果缺少{t['evidence']}，就很难区分事实与推测。"
                  f"一种可行思路是{t['action']}，同时把{t['risk']}纳入事前评估。"
                  f"实践中，可以先从{t['pilot']}开始，设置指标并比较措施实施前后的变化。"
                  "相关部门还应公开信息，邀请不同立场的人共同参与评估。"
                  "只有同时考虑公平、成本与长期效果，建议才可能真正落实。"
                )
                reading_vi=(
                  f"Khi thảo luận về “{vi_title}”, trước hết cần xác định {t['issue_vi']} và làm rõ tác động đối với {t['group_vi']}. "
                  f"Nếu thiếu {t['evidence_vi']}, sẽ khó phân biệt sự thật với suy đoán. "
                  f"Một hướng khả thi là {t['action_vi']}, đồng thời đưa {t['risk_vi']} vào đánh giá từ trước. "
                  f"Có thể bắt đầu từ {t['pilot_vi']}, đặt chỉ số và so sánh thay đổi trước, sau khi thực hiện. "
                  "Các cơ quan liên quan cần công khai thông tin và mời những người có quan điểm khác nhau cùng đánh giá. "
                  "Chỉ khi cân nhắc tính công bằng, chi phí và hiệu quả dài hạn, đề xuất mới có thể được triển khai thực chất."
                )
                reading_title=f"专题阅读 · {title}"
                lesson["quiz"]=hsk5_quiz(t,title,i)
                lesson["recall"]=[
                  [f"Tóm tắt vấn đề cốt lõi của chủ đề “{vi_title}”.",f"讨论《{title}》时，首先要界定{t['issue']}，再核对相关证据。"],
                  ["Nêu nhóm chịu tác động trực tiếp.",f"制定方案时，应充分听取{t['group']}的意见，并回应其实际需要。"],
                  ["Nêu một rủi ro cần phòng tránh.",f"如果忽视{t['risk']}，即使初衷合理，也可能造成新的问题。"],
                  ["Đề xuất một bước triển khai phù hợp.",f"可以先{t['action']}，并根据试行结果逐步修正细节。"],
                  ["Nêu tiêu chí đánh giá kết quả.","评价方案时，既要看近期成效，也要分析执行成本和长期影响。"],
                ]
                listen_question=f"Theo đoạn nghe, vấn đề trọng tâm cần giải quyết trong chủ đề “{vi_title}” là gì?"
                correct=f"Làm rõ {t['issue_vi']} và nhu cầu của {t['group_vi']}."
                answer=i%3
                options=rotated(correct,["Chỉ công bố khẩu hiệu mà không kiểm tra dữ liệu.","Chỉ xem xét chi phí trước mắt, bỏ qua tác động lâu dài."],answer)
            else:
                reading_zh=(
                  f"分析《{title}》时，不能把复杂争议简化为单一指标。关键在于界定{t['issue']}，并考察制度如何影响{t['group']}。"
                  f"若数据仅呈现平均值，某些群体的实际负担可能被掩盖；所以{t['evidence']}必须可追溯、可复核。"
                  f"与此同时，政策制定者应正视{t['constraint']}，而非把执行难题归咎于个体。"
                  f"可以通过{t['measure']}建立持续监测机制，并把申诉、复核和修订纳入程序。"
                  f"当出现{t['risk']}时，相关机构应说明依据、承担责任，并公开调整过程。"
                  "最终判断不能只看短期效率，还应检验程序是否公正、资源配置是否合理以及制度能否持续运作。"
                )
                reading_vi=(
                  f"Phân tích “{vi_title}” không thể giản lược tranh luận phức tạp thành một chỉ số. "
                  f"Trọng tâm là xác định {t['issue_vi']} và xem xét thể chế tác động ra sao đến {t['group_vi']}. "
                  f"Nếu dữ liệu chỉ trình bày giá trị trung bình, gánh nặng thực tế có thể bị che khuất; vì vậy {t['evidence_vi']} phải truy xuất và kiểm tra lại được. "
                  f"Người hoạch định chính sách cần nhìn nhận {t['constraint_vi']}, thay vì quy mọi khó khăn cho cá nhân. "
                  f"Có thể thiết lập giám sát liên tục thông qua {t['measure_vi']}, đồng thời đưa khiếu nại, rà soát và sửa đổi vào quy trình. "
                  f"Khi xuất hiện tình trạng {t['risk_vi']}, cơ quan liên quan phải nêu căn cứ, nhận trách nhiệm và công khai điều chỉnh. "
                  "Đánh giá cuối cùng phải xem xét tính công bằng của quy trình, sự hợp lý trong phân bổ nguồn lực và khả năng vận hành bền vững."
                )
                reading_title=f"制度分析与深度阅读 · {title}"
                lesson["recall"]=[
                  [f"从制度角度概括《{title}》的核心议题。",f"分析《{title}》时，必须识别{t['issue']}，并说明制度安排如何影响不同群体。"],
                  ["指出需要优先考虑的群体。",f"政策设计应回应{t['group']}的实际处境，而不能只依据总体平均数据。"],
                  ["说明一项制度性风险。",f"如果忽略{t['risk']}，即使政策目标合理，也可能削弱公众信任。"],
                  ["提出可审查的治理措施。",f"可以通过{t['measure']}，并结合{t['evidence']}持续检查执行效果。"],
                  ["说明长期评估的原则。","长期评估既要检验程序正当性，也要追踪资源分配和实际效果。"],
                ]
                prior=lesson.get("quiz",[])
                if len(prior)!=5:
                    raise SystemExit(f"HSK6 lesson {i+1}: expected five quiz items")
                answer0=(i*5)%3
                q0=[
                  f"本课所讨论的《{title}》最需要优先处理哪一项治理难题？",
                  rotated(f"兼顾{t['group']}的权利，并以可复核证据明确责任",["只提高单项指标，不说明影响范围","把执行困难全部转交给个人承担"],answer0),
                  answer0,
                  "本课强调以证据识别制度影响，并建立能够复核和追责的安排。",
                ]
                quiz=[q0]
                for qi,raw in enumerate(prior[1:],start=1):
                    q=list(raw)
                    if len(q[1])!=3:
                        raise SystemExit(f"HSK6 lesson {i+1}: malformed grammar quiz options")
                    target=(i*5+qi)%3
                    old_answer=int(q[2])
                    options=list(q[1])
                    correct_option=options.pop(old_answer)
                    pinyin_options=list(q[5]) if len(q)>5 and isinstance(q[5],list) else None
                    correct_pinyin=None
                    if pinyin_options is not None:
                        if len(pinyin_options)!=3:
                            raise SystemExit(f"HSK6 lesson {i+1}: Pinyin options do not align")
                        correct_pinyin=pinyin_options.pop(old_answer)
                    options.insert(target,correct_option)
                    q[1]=options
                    q[2]=target
                    if pinyin_options is not None:
                        pinyin_options.insert(target,correct_pinyin)
                        q[5]=pinyin_options
                    quiz.append(q)
                lesson["quiz"]=replace_strings(quiz,old_title,title,old_vi,vi_title)
                listen_question=f"根据听力内容，哪一项最能说明《{title}》的制度难点？"
                correct=f"既要处理{t['issue_vi']}，也要保障{t['group_vi']}的权利。"
                answer=i%3
                options=rotated(correct,["只追求单一数字的改善，不必公开资料。","把问题完全交给个人处理，不需要制度协调。"],answer)

            # The reading section includes the lesson interview excerpt, keeping its dialogue and reading source aligned.
            excerpt=lesson["dialogues"][0]["lines"]
            reading_zh += " 访谈摘录：" + " ".join(line[1] for line in excerpt)
            reading_vi += " Phần trích phỏng vấn: " + " ".join(line[3] for line in excerpt)
            lesson["reading"]={"title":reading_title,"zh":reading_zh,"py":py(reading_zh),"vi":reading_vi,"titlePinyin":py(reading_title)}
            first=lesson["dialogues"][0]["lines"]
            listen_zh=" ".join(f"{x[0]}：{x[1]}" for x in first)
            listen_py=" ".join(f"{x[4]}：{x[2]}" for x in first)
            listen_vi=" ".join(x[3] for x in first)
            lesson["listening"]={
              "zh":listen_zh,"question":listen_question,"options":options,"answer":answer,
              "why":("Đoạn nghe nhấn mạnh " + (t["issue_vi"] if level==5 else t["issue_vi"]) + " và yêu cầu dựa vào bằng chứng."),
              "py":listen_py,"vi":listen_vi,"optionsPinyin":["","",""],
            }
            # HSK 6 title replacement creates a fresh nested object; persist it into the lessons array.
            lessons[i]=lesson
        data["version"]="HSK5-15-lesson-content-v2-independent-20261219" if level==5 else "HSK6-15-lesson-content-v3-independent-20261219"
        path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")

    replacements={
      "hsk5-course-20261217g":"hsk5-course-20261219a",
      "hsk6-course-20261218b":"hsk6-course-20261219a",
      "menu18-hsk-course-20261218-hsk6-content-b":"menu18-hsk-course-20261219-hsk5-6-content-a",
      "bvt-cache-20261218-hsk6-content-b":"bvt-cache-20261219-hsk5-6-content-a",
      "hoc-trung-app-shell-v43-0-menu18-hsk6-content-20261218b":"hoc-trung-app-shell-v43-0-menu18-hsk5-6-content-20261219a",
      "20261217g":"20261219a",
      "20261218b":"20261219a",
      "hoc-trung-app-shell-v43-0-menu18-qa-remediation-20261218a":"hoc-trung-app-shell-v43-0-menu18-hsk5-6-content-20261219a",
    }
    paths=[ROOT/"menu18-hsk-course.js",ROOT/"index.html",ROOT/"sw.js",*sorted((ROOT/"qa-tests").glob("*.cjs"))]
    for f in paths:
        text=f.read_text(encoding="utf-8")
        old=text
        for a,b in replacements.items():
            text=text.replace(a,b)
        if f.name=="hsk3-6-course.test.cjs":
            text=text.replace("assert.equal(hsk6.version, 'HSK6-15-lesson-content-v2');","assert.equal(hsk6.version, 'HSK6-15-lesson-content-v3-independent-20261219');")
        if text!=old:
            f.write_text(text,encoding="utf-8")

    test_file=ROOT/"qa-tests/hsk3-6-course.test.cjs"
    tests=test_file.read_text(encoding="utf-8")
    marker="HSK5 and HSK6 have independent, lesson-specific learning content"
    if marker not in tests:
        tests += r"""

test('HSK5 and HSK6 have independent, lesson-specific learning content', () => {
  const hsk5 = courses[5], hsk6 = courses[6];
  assert.equal(hsk5.version, 'HSK5-15-lesson-content-v2-independent-20261219');
  assert.equal(hsk6.version, 'HSK6-15-lesson-content-v3-independent-20261219');
  for (const [level, course, goalCount] of [[5,hsk5,4],[6,hsk6,5]]) {
    assert.equal(new Set(course.lessons.map(x => JSON.stringify(x.goals))).size, 15);
    assert.ok(course.lessons.every(x => x.goals.length === goalCount));
    assert.equal(new Set(course.lessons.map(x => x.reading.zh)).size, 15);
    assert.equal(new Set(course.lessons.map(x => x.listening.zh)).size, 15);
    for (let slot = 0; slot < 3; slot++) {
      const texts = course.lessons.map(x => x.dialogues[slot].lines.map(line => line[1]).join(' '));
      assert.equal(new Set(texts).size, 15, 'HSK '+level+' dialogue '+(slot+1)+' must be unique');
    }
    const positions = [0,0,0];
    for (const lesson of course.lessons) {
      assert.ok(lesson.reading.py && lesson.reading.titlePinyin && lesson.listening.py);
      for (const q of lesson.quiz) {
        assert.equal(q[1].length, 3);
        assert.ok(q[2] >= 0 && q[2] < 3);
        positions[q[2]]++;
      }
    }
    assert.deepEqual(positions, [25,25,25], 'HSK '+level+' answer positions must be balanced');
    if (level === 5) {
      assert.equal(new Set(course.lessons.map(x => JSON.stringify(x.quiz))).size, 15);
    }
  }
  for (let i = 0; i < 15; i++) {
    assert.notEqual(hsk6.lessons[i].title, hsk5.lessons[i].title);
    assert.ok(!hsk6.lessons[i].title.startsWith(hsk5.lessons[i].title));
    assert.notEqual(hsk6.lessons[i].vi, hsk5.lessons[i].vi);
    assert.notEqual(hsk6.lessons[i].theme, hsk5.lessons[i].theme);
  }
});
"""
        test_file.write_text(tests,encoding="utf-8")

    # Verify all intended counts and balances before CI's Node regression suite.
    for level in (5,6):
        data=json.loads((ROOT/f"data/hsk{level}-course-lessons.json").read_text(encoding="utf-8"))
        pos=[0,0,0]
        for lesson in data["lessons"]:
            if len(lesson["dialogues"])!=3 or len(lesson["quiz"])!=5:
                raise SystemExit(f"HSK{level} lesson {lesson['n']}: incomplete sections")
            for q in lesson["quiz"]:
                pos[int(q[2])]+=1
        if pos!=[25,25,25]:
            raise SystemExit(f"HSK{level}: answer distribution is {pos}")
        if len({x["reading"]["zh"] for x in data["lessons"]})!=15:
            raise SystemExit(f"HSK{level}: duplicate readings")
        if len({x["listening"]["zh"] for x in data["lessons"]})!=15:
            raise SystemExit(f"HSK{level}: duplicate listening texts")
    print("HSK 5-6 rebuilt: 30 lessons; 3,400 vocabulary entries and 150 grammar entries retained.")

if __name__=="__main__":
    main()
