// content_classifier.rs - 智能内容分类模块
// 使用正则表达式对剪贴板内容进行自动分类

use regex::Regex;
use serde::{Deserialize, Serialize};
use std::sync::LazyLock;

/// 内容分类枚举
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum ContentCategory {
    /// 纯文本
    Text,
    /// 网址链接
    Url,
    /// 电子邮件
    Email,
    /// 电话号码
    Phone,
    /// 邮寄地址
    Address,
    /// 代码片段
    Code,
    /// 信用卡号
    CreditCard,
    /// API 密钥
    ApiKey,
    /// 密码
    Password,
    /// 社会安全号码 (SSN)
    Ssn,
    /// JSON 数据
    Json,
    /// IP 地址
    IpAddress,
    /// 颜色代码 (HEX)
    Color,
    /// 未分类
    Unknown,
}

impl std::fmt::Display for ContentCategory {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            ContentCategory::Text => write!(f, "text"),
            ContentCategory::Url => write!(f, "url"),
            ContentCategory::Email => write!(f, "email"),
            ContentCategory::Phone => write!(f, "phone"),
            ContentCategory::Address => write!(f, "address"),
            ContentCategory::Code => write!(f, "code"),
            ContentCategory::CreditCard => write!(f, "credit_card"),
            ContentCategory::ApiKey => write!(f, "api_key"),
            ContentCategory::Password => write!(f, "password"),
            ContentCategory::Ssn => write!(f, "ssn"),
            ContentCategory::Json => write!(f, "json"),
            ContentCategory::IpAddress => write!(f, "ip_address"),
            ContentCategory::Color => write!(f, "color"),
            ContentCategory::Unknown => write!(f, "unknown"),
        }
    }
}

/// 预编译的正则表达式集合 (LazyLock 延迟初始化，线程安全)
struct Patterns {
    // 网址匹配
    url: Regex,
    // 电子邮件匹配
    email: Regex,
    // 电话号码匹配 (支持国际格式)
    phone: Regex,
    // 信用卡号匹配 (Visa, MasterCard, Amex, Discover)
    credit_card: Regex,
    // API 密钥匹配 (常见格式)
    api_key: Regex,
    // 密码匹配 (常见密码字段格式)
    password: Regex,
    // SSN 匹配
    ssn: Regex,
    // JSON 匹配
    json: Regex,
    // IP 地址匹配
    ip_address: Regex,
    // 颜色代码匹配
    color: Regex,
    // 代码特征匹配
    code_indicators: Vec<Regex>,
    // 地址特征匹配
    address_indicators: Vec<Regex>,
}

impl Patterns {
    fn new() -> Self {
        Self {
            // URL 匹配 - 支持 http/https/ftp 等协议
            url: Regex::new(
                r"(?i)https?://[^\s<>\"{}|\\^`\[\]]+|www\.[^\s<>\"{}|\\^`\[\]]+\.[a-z]{2,}",
            )
            .unwrap(),

            // 电子邮件匹配
            email: Regex::new(
                r"(?i)[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}",
            )
            .unwrap(),

            // 电话号码匹配 - 支持多种国际格式
            phone: Regex::new(
                r"(?:\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}",
            )
            .unwrap(),

            // 信用卡号匹配 (Luhn 算法格式)
            credit_card: Regex::new(
                r"\b(?:4\d{12}(?:\d{3})?|5[1-5]\d{14}|3[47]\d{13}|6(?:011|5\d{2})\d{12}|(?:2131|1800|35\d{3})\d{11})\b",
            )
            .unwrap(),

            // API 密钥匹配 - 常见前缀格式
            api_key: Regex::new(
                r"(?i)(?:sk|pk|api[_\-]?key|secret[_\-]?key|access[_\-]?token|bearer|auth[_\-]?token|private[_\-]?key)[\s\-_:=\"']+\S{8,}",
            )
            .unwrap(),

            // 密码匹配 - 常见密码字段格式
            password: Regex::new(
                r"(?i)(?:password|passwd|pwd|pass)[\s\-_:=\"']+\S{4,}",
            )
            .unwrap(),

            // SSN 匹配 (美国社会安全号码)
            ssn: Regex::new(r"\b\d{3}-\d{2}-\d{4}\b").unwrap(),

            // JSON 匹配 - 以 { 或 [ 开头和结尾
            json: Regex::new(r"^\s*[\{\[].*[\}\]]\s*$").unwrap(),

            // IP 地址匹配 (IPv4)
            ip_address: Regex::new(
                r"\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b",
            )
            .unwrap(),

            // 颜色代码匹配 (HEX 格式)
            color: Regex::new(
                r"(?i)(?:#(?:[0-9a-f]{3}){1,2}|rgb\s*\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\))",
            )
            .unwrap(),

            // 代码特征指示器
            code_indicators: vec![
                // 函数定义
                Regex::new(r"(?:function|def|fn|func|pub\s+fn|let|const|var|class|struct|enum|interface|import|from|require|use)\s").unwrap(),
                // 代码块标记
                Regex::new(r"[{};]\s*$").unwrap(),
                // 缩进代码块
                Regex::new(r"(?:^\s{2,}|\t)(?:if|else|for|while|return|print|console|fmt|println)").unwrap(),
                // 编程语言关键字
                Regex::new(r"(?:println!|print!|console\.log|System\.out|printf|echo\s)").unwrap(),
                // HTML/XML 标签
                Regex::new(r"<(?:div|span|p|a|img|html|body|head|script|style|input|button|form)[\s>]").unwrap(),
                // SQL 语句
                Regex::new(r"(?i)(?:SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP)\s").unwrap(),
            ],

            // 地址特征指示器
            address_indicators: vec![
                // 邮政编码
                Regex::new(r"\b\d{5,6}\b").unwrap(),
                // 常见地址关键词
                Regex::new(
                    r"(?:省|市|区|县|镇|乡|村|路|街|号|室|栋|楼|层|座|幢|弄|巷|胡同|大道|广场|花园|小区|公寓|大厦)",
                )
                .unwrap(),
                // 英文地址
                Regex::new(
                    r"(?:Street|St|Avenue|Ave|Boulevard|Blvd|Road|Rd|Drive|Dr|Lane|Ln|Way|Court|Ct|Place|Pl)\b",
                )
                .unwrap(),
                // 州/省缩写
                Regex::new(
                    r"\b(?:AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)\b",
                )
                .unwrap(),
            ],
        }
    }
}

/// 全局正则表达式实例 (线程安全，延迟初始化)
static PATTERNS: LazyLock<Patterns> = LazyLock::new(Patterns::new);

/// 内容分类器
pub struct ContentClassifier;

impl ContentClassifier {
    /// 对给定文本内容进行分类
    /// 返回最匹配的内容类别
    pub fn classify(content: &str) -> ContentCategory {
        if content.is_empty() {
            return ContentCategory::Unknown;
        }

        let trimmed = content.trim();

        // 优先检测敏感内容类型
        if PATTERNS.password.is_match(trimmed) {
            return ContentCategory::Password;
        }
        if PATTERNS.api_key.is_match(trimmed) {
            return ContentCategory::ApiKey;
        }
        if PATTERNS.credit_card.is_match(trimmed) {
            return ContentCategory::CreditCard;
        }
        if PATTERNS.ssn.is_match(trimmed) {
            return ContentCategory::Ssn;
        }

        // 检测结构化内容
        if PATTERNS.email.is_match(trimmed) && !PATTERNS.url.is_match(trimmed) {
            return ContentCategory::Email;
        }
        if PATTERNS.url.is_match(trimmed) {
            return ContentCategory::Url;
        }
        if PATTERNS.phone.is_match(trimmed) {
            return ContentCategory::Phone;
        }
        if PATTERNS.ip_address.is_match(trimmed) {
            return ContentCategory::IpAddress;
        }
        if PATTERNS.color.is_match(trimmed) {
            return ContentCategory::Color;
        }

        // 检测 JSON
        if PATTERNS.json.is_match(trimmed) {
            // 验证是否为有效 JSON
            if serde_json::from_str::<serde_json::Value>(trimmed).is_ok() {
                return ContentCategory::Json;
            }
        }

        // 检测代码特征
        if Self::detect_code(trimmed) {
            return ContentCategory::Code;
        }

        // 检测地址特征
        if Self::detect_address(trimmed) {
            return ContentCategory::Address;
        }

        // 默认为纯文本
        ContentCategory::Text
    }

    /// 检测内容是否包含代码特征
    fn detect_code(content: &str) -> bool {
        let mut score = 0;
        let lines: Vec<&str> = content.lines().collect();

        for pattern in &PATTERNS.code_indicators {
            if pattern.is_match(content) {
                score += 2;
            }
        }

        // 检查是否包含编程语言常见符号
        let code_symbols = ['{', '}', ';', '(', ')', '=', '+', '-', '*', '/', '<', '>', '&', '|'];
        let symbol_count = content.chars().filter(|c| code_symbols.contains(c)).count();
        let total_chars = content.chars().count();

        if total_chars > 0 {
            let symbol_ratio = symbol_count as f64 / total_chars as f64;
            if symbol_ratio > 0.15 {
                score += 3;
            }
        }

        // 多行内容中缩进比例高
        if lines.len() > 2 {
            let indented_lines = lines
                .iter()
                .filter(|line| line.starts_with(' ') || line.starts_with('\t'))
                .count();
            let indent_ratio = indented_lines as f64 / lines.len() as f64;
            if indent_ratio > 0.5 {
                score += 2;
            }
        }

        score >= 3
    }

    /// 检测内容是否包含地址特征
    fn detect_address(content: &str) -> bool {
        let mut score = 0;

        for pattern in &PATTERNS.address_indicators {
            if pattern.is_match(content) {
                score += 2;
            }
        }

        // 地址通常包含数字和文字的混合
        let has_digits = content.chars().any(|c| c.is_ascii_digit());
        let has_letters = content.chars().any(|c| c.is_alphabetic());
        if has_digits && has_letters {
            score += 1;
        }

        // 地址通常包含空格分隔的多个部分
        let parts: Vec<&str> = content.split_whitespace().collect();
        if parts.len() >= 3 && parts.len() <= 10 {
            score += 1;
        }

        score >= 3
    }

    /// 获取分类的显示名称 (中文)
    pub fn category_display_name(category: &ContentCategory) -> String {
        match category {
            ContentCategory::Text => "纯文本".to_string(),
            ContentCategory::Url => "网址链接".to_string(),
            ContentCategory::Email => "电子邮件".to_string(),
            ContentCategory::Phone => "电话号码".to_string(),
            ContentCategory::Address => "邮寄地址".to_string(),
            ContentCategory::Code => "代码片段".to_string(),
            ContentCategory::CreditCard => "信用卡号".to_string(),
            ContentCategory::ApiKey => "API 密钥".to_string(),
            ContentCategory::Password => "密码".to_string(),
            ContentCategory::Ssn => "社会安全号码".to_string(),
            ContentCategory::Json => "JSON 数据".to_string(),
            ContentCategory::IpAddress => "IP 地址".to_string(),
            ContentCategory::Color => "颜色代码".to_string(),
            ContentCategory::Unknown => "未分类".to_string(),
        }
    }

    /// 判断给定分类是否为敏感内容
    pub fn is_sensitive_category(category: &ContentCategory) -> bool {
        matches!(
            category,
            ContentCategory::Password
                | ContentCategory::ApiKey
                | ContentCategory::CreditCard
                | ContentCategory::Ssn
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_classify_url() {
        assert_eq!(
            ContentClassifier::classify("https://www.example.com/path"),
            ContentCategory::Url
        );
        assert_eq!(
            ContentClassifier::classify("www.google.com"),
            ContentCategory::Url
        );
    }

    #[test]
    fn test_classify_email() {
        assert_eq!(
            ContentClassifier::classify("user@example.com"),
            ContentCategory::Email
        );
    }

    #[test]
    fn test_classify_phone() {
        assert_eq!(
            ContentClassifier::classify("+86 138-0013-8000"),
            ContentCategory::Phone
        );
    }

    #[test]
    fn test_classify_code() {
        assert_eq!(
            ContentClassifier::classify("fn main() {\n    println!(\"Hello\");\n}"),
            ContentCategory::Code
        );
    }

    #[test]
    fn test_classify_json() {
        assert_eq!(
            ContentClassifier::classify("{\"name\": \"test\", \"value\": 42}"),
            ContentCategory::Json
        );
    }

    #[test]
    fn test_classify_credit_card() {
        assert_eq!(
            ContentClassifier::classify("4111111111111111"),
            ContentCategory::CreditCard
        );
    }

    #[test]
    fn test_classify_api_key() {
        assert_eq!(
            ContentClassifier::classify("sk-abc123def456ghi789jkl0"),
            ContentCategory::ApiKey
        );
    }

    #[test]
    fn test_classify_password() {
        assert_eq!(
            ContentClassifier::classify("password: MySecret123!"),
            ContentCategory::Password
        );
    }

    #[test]
    fn test_classify_ip_address() {
        assert_eq!(
            ContentClassifier::classify("192.168.1.100"),
            ContentCategory::IpAddress
        );
    }

    #[test]
    fn test_classify_color() {
        assert_eq!(
            ContentClassifier::classify("#FF5733"),
            ContentCategory::Color
        );
        assert_eq!(
            ContentClassifier::classify("rgb(255, 87, 51)"),
            ContentCategory::Color
        );
    }

    #[test]
    fn test_classify_text() {
        assert_eq!(
            ContentClassifier::classify("这是一段普通的文本内容"),
            ContentCategory::Text
        );
    }

    #[test]
    fn test_is_sensitive_category() {
        assert!(ContentClassifier::is_sensitive_category(&ContentCategory::Password));
        assert!(ContentClassifier::is_sensitive_category(&ContentCategory::ApiKey));
        assert!(ContentClassifier::is_sensitive_category(&ContentCategory::CreditCard));
        assert!(!ContentClassifier::is_sensitive_category(&ContentCategory::Text));
        assert!(!ContentClassifier::is_sensitive_category(&ContentCategory::Url));
    }
}
