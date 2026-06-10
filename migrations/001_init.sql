-- 会员等级表
CREATE TABLE membership_levels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    duration_days INTEGER NOT NULL,
    sessions_included INTEGER DEFAULT 0,
    discount DECIMAL(3,2) DEFAULT 1.00,
    color VARCHAR(20) DEFAULT '#3b82f6',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 教练表
CREATE TABLE coaches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) NOT NULL,
    phone VARCHAR(20),
    specialty VARCHAR(100),
    avatar VARCHAR(255),
    hourly_rate DECIMAL(10,2) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 会员表
CREATE TABLE members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    gender VARCHAR(10),
    birthday DATE,
    level_id INTEGER,
    expire_date DATE,
    balance DECIMAL(10,2) DEFAULT 0,
    remaining_sessions INTEGER DEFAULT 0,
    makeup_sessions INTEGER DEFAULT 0,
    consecutive_absences INTEGER DEFAULT 0,
    avatar VARCHAR(255),
    remark TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (level_id) REFERENCES membership_levels(id)
);

-- 课程表
CREATE TABLE courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL,
    coach_id INTEGER,
    venue VARCHAR(100),
    capacity INTEGER NOT NULL DEFAULT 10,
    price DECIMAL(10,2) NOT NULL,
    sessions_total INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (coach_id) REFERENCES coaches(id)
);

-- 场次表
CREATE TABLE sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL,
    session_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    venue VARCHAR(100),
    actual_attendance INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- 报名表
CREATE TABLE enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    enroll_date DATE NOT NULL,
    remaining_sessions INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id),
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- 签到表
CREATE TABLE checkins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL,
    session_id INTEGER NOT NULL,
    status VARCHAR(20) NOT NULL,
    checkin_time DATETIME,
    remark TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id),
    FOREIGN KEY (session_id) REFERENCES sessions(id)
);

-- 钱包表
CREATE TABLE wallets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER UNIQUE NOT NULL,
    balance DECIMAL(10,2) DEFAULT 0,
    total_recharge DECIMAL(10,2) DEFAULT 0,
    total_consume DECIMAL(10,2) DEFAULT 0,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id)
);

-- 交易记录表
CREATE TABLE transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL,
    type VARCHAR(20) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    sessions INTEGER DEFAULT 0,
    payment_method VARCHAR(20),
    remark TEXT,
    related_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id)
);

-- 索引
CREATE INDEX idx_member_phone ON members(phone);
CREATE INDEX idx_member_level ON members(level_id);
CREATE INDEX idx_member_expire ON members(expire_date);
CREATE INDEX idx_course_type ON courses(type);
CREATE INDEX idx_course_coach ON courses(coach_id);
CREATE INDEX idx_session_date ON sessions(session_date);
CREATE INDEX idx_session_course ON sessions(course_id);
CREATE INDEX idx_checkin_member ON checkins(member_id);
CREATE INDEX idx_checkin_session ON checkins(session_id);
CREATE INDEX idx_transaction_member ON transactions(member_id);
CREATE INDEX idx_transaction_date ON transactions(created_at);
