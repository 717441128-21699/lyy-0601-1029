-- 初始会员等级数据
INSERT INTO membership_levels (name, price, duration_days, sessions_included, discount, color) VALUES
('普通会员', 300.00, 90, 10, 1.00, '#6b7280'),
('银卡会员', 800.00, 180, 30, 0.90, '#9ca3af'),
('金卡会员', 1500.00, 365, 60, 0.85, '#f59e0b'),
('钻石会员', 3000.00, 365, 120, 0.75, '#3b82f6');

-- 初始教练数据
INSERT INTO coaches (name, phone, specialty, hourly_rate) VALUES
('张教练', '13800138001', '羽毛球专业教练，国家一级运动员', 200.00),
('李教练', '13800138002', '篮球教练，CBA退役球员', 250.00),
('王教练', '13800138003', '瑜伽教练，国际认证', 150.00),
('陈教练', '13800138004', '健身教练，体能训练专家', 180.00);

-- 初始会员数据
INSERT INTO members (name, phone, gender, birthday, level_id, expire_date, balance, remaining_sessions, makeup_sessions, remark) VALUES
('张三', '13900139001', 'male', '1990-05-15', 3, '2027-06-10', 500.00, 45, 2, '喜欢羽毛球和篮球'),
('李四', '13900139002', 'female', '1995-08-20', 2, '2026-12-10', 200.00, 20, 0, '每周三周六上课'),
('王五', '13900139003', 'male', '1988-03-10', 4, '2027-06-10', 1500.00, 100, 5, 'VIP客户，需要提前预约'),
('赵六', '13900139004', 'female', '1992-11-25', 1, '2026-09-10', 50.00, 5, 0, '新会员，刚报名'),
('孙七', '13900139005', 'male', '1985-07-08', 3, '2027-01-15', 300.00, 35, 1, '公司团购会员'),
('周八', '13900139006', 'female', '1998-02-14', 2, '2026-12-20', 150.00, 18, 0, '大学生，周末上课'),
('吴九', '13900139007', 'male', '1991-09-30', 1, '2026-08-01', 20.00, 2, 0, '即将到期，需要提醒续费'),
('郑十', '13900139008', 'female', '1994-04-05', 4, '2027-05-20', 2000.00, 95, 3, '长期客户，推荐朋友多');

-- 为会员创建钱包
INSERT INTO wallets (member_id, balance, total_recharge, total_consume) VALUES
(1, 500.00, 2000.00, 1500.00),
(2, 200.00, 1000.00, 800.00),
(3, 1500.00, 5000.00, 3500.00),
(4, 50.00, 300.00, 250.00),
(5, 300.00, 1500.00, 1200.00),
(6, 150.00, 800.00, 650.00),
(7, 20.00, 300.00, 280.00),
(8, 2000.00, 3000.00, 1000.00);

-- 初始课程数据
INSERT INTO courses (name, type, coach_id, venue, capacity, price, sessions_total) VALUES
('羽毛球基础班', 'group', 1, '羽毛球馆1号场', 12, 100.00, 12),
('羽毛球提高班', 'group', 1, '羽毛球馆2号场', 8, 150.00, 16),
('篮球训练班', 'group', 2, '篮球场', 15, 80.00, 20),
('一对一羽毛球私教', 'private', 1, '羽毛球馆VIP场', 1, 300.00, 10),
('一对一篮球私教', 'private', 2, '篮球场VIP区', 1, 350.00, 10),
('瑜伽放松课', 'group', 3, '瑜伽室', 20, 50.00, 8),
('周末羽毛球友谊赛', 'activity', 1, '羽毛球馆主馆', 24, 30.00, 1),
('健身减脂营', 'group', 4, '健身房', 10, 200.00, 12);

-- 初始场次数据 (本周的课程安排)
INSERT INTO sessions (course_id, session_date, start_time, end_time, venue) VALUES
-- 羽毛球基础班 周一、周三、周五 19:00-20:30
(1, date('now', 'weekday 1'), '19:00', '20:30', '羽毛球馆1号场'),
(1, date('now', 'weekday 3'), '19:00', '20:30', '羽毛球馆1号场'),
(1, date('now', 'weekday 5'), '19:00', '20:30', '羽毛球馆1号场'),
-- 羽毛球提高班 周二、周四 20:00-21:30
(2, date('now', 'weekday 2'), '20:00', '21:30', '羽毛球馆2号场'),
(2, date('now', 'weekday 4'), '20:00', '21:30', '羽毛球馆2号场'),
-- 篮球训练班 周六、周日 09:00-11:00
(3, date('now', 'weekday 6'), '09:00', '11:00', '篮球场'),
(3, date('now', 'weekday 0'), '09:00', '11:00', '篮球场'),
-- 瑜伽课 周一、周三、周五 18:00-19:00
(6, date('now', 'weekday 1'), '18:00', '19:00', '瑜伽室'),
(6, date('now', 'weekday 3'), '18:00', '19:00', '瑜伽室'),
(6, date('now', 'weekday 5'), '18:00', '19:00', '瑜伽室'),
-- 健身减脂营 周二、周四 19:00-20:30
(8, date('now', 'weekday 2'), '19:00', '20:30', '健身房'),
(8, date('now', 'weekday 4'), '19:00', '20:30', '健身房'),
-- 今天的一些场次 (用于演示)
(1, date('now'), '19:00', '20:30', '羽毛球馆1号场'),
(3, date('now'), '10:00', '12:00', '篮球场'),
(6, date('now'), '18:00', '19:00', '瑜伽室');

-- 初始报名数据
INSERT INTO enrollments (member_id, course_id, enroll_date, remaining_sessions) VALUES
(1, 1, date('now', '-30 days'), 8),
(1, 3, date('now', '-20 days'), 15),
(2, 1, date('now', '-25 days'), 10),
(2, 6, date('now', '-15 days'), 6),
(3, 2, date('now', '-40 days'), 14),
(3, 4, date('now', '-10 days'), 8),
(4, 1, date('now', '-5 days'), 12),
(5, 3, date('now', '-35 days'), 18),
(5, 8, date('now', '-20 days'), 10),
(6, 6, date('now', '-10 days'), 7),
(7, 1, date('now', '-60 days'), 3),
(8, 2, date('now', '-50 days'), 12),
(8, 5, date('now', '-15 days'), 8);

-- 初始签到数据 (过去7天的签到记录)
INSERT INTO checkins (member_id, session_id, status, checkin_time, remark) VALUES
-- 张三的签到记录
(1, 1, 'checked', datetime('now', '-6 days', '19:05'), ''),
(1, 1, 'checked', datetime('now', '-4 days', '19:02'), ''),
(1, 3, 'leave', NULL, '家里有事请假'),
-- 李四的签到记录
(2, 1, 'checked', datetime('now', '-6 days', '19:10'), ''),
(2, 6, 'checked', datetime('now', '-6 days', '18:03'), ''),
(2, 1, 'absent', NULL, '无故缺席'),
-- 王五的签到记录
(3, 2, 'checked', datetime('now', '-5 days', '20:05'), ''),
(3, 2, 'checked', datetime('now', '-3 days', '20:02'), ''),
(3, 4, 'makeup', datetime('now', '-2 days', '15:00'), '补课'),
-- 赵六的签到记录
(4, 1, 'checked', datetime('now', '-3 days', '19:08'), ''),
-- 孙七的签到记录
(5, 3, 'checked', datetime('now', '-7 days', '09:10'), ''),
(5, 8, 'checked', datetime('now', '-5 days', '19:05'), ''),
(5, 3, 'checked', datetime('now', '09:15'), ''),
-- 周八的签到记录
(6, 6, 'checked', datetime('now', '-4 days', '18:02'), ''),
(6, 6, 'checked', datetime('now', '-2 days', '18:05'), ''),
-- 郑十的签到记录
(8, 2, 'checked', datetime('now', '-5 days', '20:08'), ''),
(8, 2, 'checked', datetime('now', '-3 days', '20:03'), ''),
(8, 5, 'checked', datetime('now', '-1 days', '14:00'), '');

-- 初始交易记录
INSERT INTO transactions (member_id, type, amount, sessions, payment_method, remark) VALUES
(1, 'recharge', 500.00, 0, 'wechat', '微信充值'),
(1, 'consume', 100.00, 1, 'balance', '羽毛球基础班'),
(1, 'consume', 80.00, 1, 'balance', '篮球训练班'),
(2, 'recharge', 300.00, 0, 'alipay', '支付宝充值'),
(2, 'consume', 100.00, 1, 'balance', '羽毛球基础班'),
(2, 'consume', 50.00, 1, 'balance', '瑜伽课'),
(3, 'recharge', 2000.00, 0, 'cash', '现金充值'),
(3, 'consume', 300.00, 1, 'balance', '一对一羽毛球私教'),
(4, 'recharge', 300.00, 0, 'wechat', '新会员充值'),
(4, 'consume', 100.00, 1, 'balance', '羽毛球基础班'),
(5, 'recharge', 1500.00, 0, 'bank', '银行转账'),
(5, 'consume', 80.00, 1, 'balance', '篮球训练班'),
(5, 'consume', 200.00, 1, 'balance', '健身减脂营'),
(6, 'recharge', 800.00, 0, 'wechat', '微信充值'),
(6, 'consume', 50.00, 1, 'balance', '瑜伽课'),
(7, 'recharge', 300.00, 0, 'cash', '现金充值'),
(7, 'consume', 100.00, 1, 'balance', '羽毛球基础班'),
(8, 'recharge', 3000.00, 0, 'alipay', '钻石会员充值'),
(8, 'consume', 350.00, 1, 'balance', '一对一篮球私教'),
(8, 'present', 200.00, 2, 'system', '推荐新会员赠送');
