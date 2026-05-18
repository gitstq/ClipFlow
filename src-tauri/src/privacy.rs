// privacy.rs - 隐私保护模块
// 自动检测和脱敏敏感内容，保护用户隐私

use regex::Regex;
use serde::{Deserialize, Serialize};
use std::sync::LazyLock;

/// 脱敏策略
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub enum RedactStrategy {
    /// 完全替换为掩码
    FullMask,
    /// 部分显示 (首尾保留)
    PartialMask,
    /// 替换为占位符文本
    Placeholder,
}

/// 脱敏结果
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RedactionResult {
    /// 脱敏后的内容
    pub redacted_content: String,
    /// 是否包含敏感信息
    pub has_sensitive: bool,
    /// 检测到的敏感信息类型列表
    pub detected_types: Vec<SensitiveType>,
}

/// 敏感信息类型
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum SensitiveType {
    /// 密码
    Password,
    /// API 密钥
    ApiKey,
    /// 令牌/Token
    Token,
    /// 信用卡号
    CreditCard,
    /// 社会安全号码 (SSN)
    Ssn,
    /// 银行卡号
    BankCard,
    /// 身份证号
    IdCard,
    /// 私钥
    PrivateKey,
}

impl std::fmt::Display for SensitiveType {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            SensitiveType::Password => write!(f, "password"),
            SensitiveType::ApiKey => write!(f, "api_key"),
            SensitiveType::Token => write!(f, "token"),
            SensitiveType::CreditCard => write!(f, "credit_card"),
            SensitiveType::Ssn => write!(f, "ssn"),
            SensitiveType::BankCard => write!(f, "bank_card"),
            SensitiveType::IdCard => write!(f, "id_card"),
            SensitiveType::PrivateKey => write!(f, "private_key"),
        }
    }
}

/// 敏感信息检测规则
struct SensitivePatterns {
    /// 密码模式
    password: Vec<Regex>,
    /// API 密钥模式
    api_key: Vec<Regex>,
    /// Token 模式
    token: Vec<Regex>,
    /// 信用卡号模式
    credit_card: Regex,
    /// SSN 模式
    ssn: Regex,
    /// 银行卡号模式 (中国)
    bank_card: Regex,
    /// 身份证号模式 (中国)
    id_card: Regex,
    /// 私钥模式
    private_key: Vec<Regex>,
}

impl SensitivePatterns {
    fn new() -> Self {
        Self {
            // 密码检测 - 常见密码字段格式
            password: vec![
                Regex::new(r"(?i)(?:password|passwd|pwd|pass)\s*[:=]\s*\S+").unwrap(),
                Regex::new(r"(?i)(?:密码|口令)\s*[:=：]\s*\S+").unwrap(),
            ],

            // API 密钥检测 - 常见前缀和格式
            api_key: vec![
                Regex::new(r"(?i)(?:sk|pk|api[_\-]?key|secret[_\-]?key|access[_\-]?key)[\s\-_:=\"']+\S{8,}").unwrap(),
                Regex::new(r"(?i)AKIA[0-9A-Z]{16}").unwrap(), // AWS Access Key
                Regex::new(r"(?i)AIza[0-9A-Za-z\-_]{35}").unwrap(), // Google API Key
                Regex::new(r"(?i)ghp_[0-9a-zA-Z]{36}").unwrap(), // GitHub PAT
                Regex::new(r"(?i)gho_[0-9a-zA-Z]{36}").unwrap(), // GitHub OAuth
                Regex::new(r"(?i)ghu_[0-9a-zA-Z]{36}").unwrap(), // GitHub User-to-Server
                Regex::new(r"(?i)ghs_[0-9a-zA-Z]{36}").unwrap(), // GitHub Server-to-Server
                Regex::new(r"(?i)glpat-[0-9a-zA-Z\-]{20}").unwrap(), // GitLab PAT
                Regex::new(r"(?i)xox[bposa]-[0-9a-zA-Z\-]{10,}").unwrap(), // Slack Token
            ],

            // Token 检测
            token: vec![
                Regex::new(r"(?i)Bearer\s+[A-Za-z0-9\-._~+/]+=*").unwrap(),
                Regex::new(r"(?i)(?:token|auth[_\-]?token|session[_\-]?id)[\s\-_:=\"']+\S{8,}").unwrap(),
                Regex::new(r"eyJ[A-Za-z0-9-_]+\.eyJ[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+").unwrap(), // JWT
                Regex::new(r"(?i)eyJhbGci[A-Za-z0-9-_]*\.eyJ[A-Za-z0-9-_]*\.[A-Za-z0-9-_]*").unwrap(), // JWT variant
            ],

            // 信用卡号 (Visa, MasterCard, Amex, Discover)
            credit_card: Regex::new(
                r"\b(?:4\d{12}(?:\d{3})?|5[1-5]\d{14}|3[47]\d{13}|6(?:011|5\d{2})\d{12}|(?:2131|1800|35\d{3})\d{11})\b",
            )
            .unwrap(),

            // SSN (美国社会安全号码)
            ssn: Regex::new(r"\b\d{3}-\d{2}-\d{4}\b").unwrap(),

            // 银行卡号 (中国 - 16-19位数字)
            bank_card: Regex::new(r"\b[3-6]\d{15,18}\b").unwrap(),

            // 身份证号 (中国 - 18位)
            id_card: Regex::new(r"\b[1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dXx]\b").unwrap(),

            // 私钥检测
            private_key: vec![
                Regex::new(r"-----BEGIN\s+(?:RSA\s+)?PRIVATE\s+KEY-----").unwrap(),
                Regex::new(r"(?i)-----BEGIN\s+EC\s+PRIVATE\s+KEY-----").unwrap(),
                Regex::new(r"(?i)-----BEGIN\s+OPENSSH\s+PRIVATE\s+KEY-----").unwrap(),
                Regex::new(r"(?i)-----BEGIN\s+PGP\s+PRIVATE\s+KEY\s+BLOCK-----").unwrap(),
            ],
        }
    }
}

/// 全局敏感信息模式实例
static SENSITIVE_PATTERNS: LazyLock<SensitivePatterns> = LazyLock::new(SensitivePatterns::new);

/// 隐私保护管理器
pub struct PrivacyGuard;

impl PrivacyGuard {
    /// 检测内容中是否包含敏感信息
    /// 返回检测到的所有敏感信息类型
    pub fn detect_sensitive(content: &str) -> Vec<SensitiveType> {
        let mut detected = Vec::new();
        let p = &*SENSITIVE_PATTERNS;

        // 检测密码
        for pattern in &p.password {
            if pattern.is_match(content) {
                if !detected.contains(&SensitiveType::Password) {
                    detected.push(SensitiveType::Password);
                }
            }
        }

        // 检测 API 密钥
        for pattern in &p.api_key {
            if pattern.is_match(content) {
                if !detected.contains(&SensitiveType::ApiKey) {
                    detected.push(SensitiveType::ApiKey);
                }
            }
        }

        // 检测 Token
        for pattern in &p.token {
            if pattern.is_match(content) {
                if !detected.contains(&SensitiveType::Token) {
                    detected.push(SensitiveType::Token);
                }
            }
        }

        // 检测信用卡号
        if p.credit_card.is_match(content) {
            detected.push(SensitiveType::CreditCard);
        }

        // 检测 SSN
        if p.ssn.is_match(content) {
            detected.push(SensitiveType::Ssn);
        }

        // 检测银行卡号
        if p.bank_card.is_match(content) {
            detected.push(SensitiveType::BankCard);
        }

        // 检测身份证号
        if p.id_card.is_match(content) {
            detected.push(SensitiveType::IdCard);
        }

        // 检测私钥
        for pattern in &p.private_key {
            if pattern.is_match(content) {
                if !detected.contains(&SensitiveType::PrivateKey) {
                    detected.push(SensitiveType::PrivateKey);
                }
            }
        }

        detected
    }

    /// 对内容进行脱敏处理
    /// 使用默认策略 (部分掩码)
    pub fn redact(content: &str) -> RedactionResult {
        Self::redact_with_strategy(content, &RedactStrategy::PartialMask)
    }

    /// 使用指定策略对内容进行脱敏处理
    pub fn redact_with_strategy(content: &str, strategy: &RedactStrategy) -> RedactionResult {
        let detected_types = Self::detect_sensitive(content);

        if detected_types.is_empty() {
            return RedactionResult {
                redacted_content: content.to_string(),
                has_sensitive: false,
                detected_types: Vec::new(),
            };
        }

        let mut redacted = content.to_string();
        let p = &*SENSITIVE_PATTERNS;

        // 脱敏密码
        for pattern in &p.password {
            redacted = Self::apply_redaction(&redacted, pattern, strategy, "密码");
        }

        // 脱敏 API 密钥
        for pattern in &p.api_key {
            redacted = Self::apply_redaction(&redacted, pattern, strategy, "API密钥");
        }

        // 脱敏 Token
        for pattern in &p.token {
            redacted = Self::apply_redaction(&redacted, pattern, strategy, "令牌");
        }

        // 脱敏信用卡号
        redacted = Self::apply_redaction(&redacted, &p.credit_card, strategy, "信用卡号");

        // 脱敏 SSN
        redacted = Self::apply_redaction(&redacted, &p.ssn, strategy, "SSN");

        // 脱敏银行卡号
        redacted = Self::apply_redaction(&redacted, &p.bank_card, strategy, "银行卡号");

        // 脱敏身份证号
        redacted = Self::apply_redaction(&redacted, &p.id_card, strategy, "身份证号");

        // 脱敏私钥 (完全替换)
        for pattern in &p.private_key {
            redacted = Self::apply_redaction(&redacted, pattern, &RedactStrategy::FullMask, "私钥");
        }

        RedactionResult {
            redacted_content: redacted,
            has_sensitive: true,
            detected_types,
        }
    }

    /// 对单个匹配应用脱敏策略
    fn apply_redaction(
        content: &str,
        pattern: &Regex,
        strategy: &RedactStrategy,
        label: &str,
    ) -> String {
        pattern
            .replace_all(content, |caps: &regex::Captures| {
                let matched = caps.get(0).unwrap().as_str();
                Self::mask_value(matched, strategy, label)
            })
            .to_string()
    }

    /// 根据策略对敏感值进行掩码处理
    fn mask_value(value: &str, strategy: &RedactStrategy, label: &str) -> String {
        match strategy {
            RedactStrategy::FullMask => {
                // 完全掩码
                format!("[{}已隐藏]", label)
            }
            RedactStrategy::PartialMask => {
                // 部分掩码 - 保留首尾
                let chars: Vec<char> = value.chars().collect();
                let len = chars.len();

                if len <= 4 {
                    // 太短则完全掩码
                    format!("[{}已隐藏]", label)
                } else {
                    let visible_start = chars.len() / 4;
                    let visible_end = chars.len() / 4;
                    let masked_len = len - visible_start - visible_end;

                    let start: String = chars[..visible_start].iter().collect();
                    let end: String = chars[len - visible_end..].iter().collect();

                    format!("{}{}{}", start, "*".repeat(masked_len.min(8)), end)
                }
            }
            RedactStrategy::Placeholder => {
                // 占位符替换
                format!("[{}: ****]", label)
            }
        }
    }

    /// 快速检查内容是否包含敏感信息 (不进行脱敏)
    pub fn is_sensitive(content: &str) -> bool {
        !Self::detect_sensitive(content).is_empty()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_detect_password() {
        let content = "password: MySecret123!";
        let detected = PrivacyGuard::detect_sensitive(content);
        assert!(detected.contains(&SensitiveType::Password));
    }

    #[test]
    fn test_detect_api_key() {
        let content = "sk-abc123def456ghi789jkl0";
        let detected = PrivacyGuard::detect_sensitive(content);
        assert!(detected.contains(&SensitiveType::ApiKey));
    }

    #[test]
    fn test_detect_jwt() {
        let content = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U";
        let detected = PrivacyGuard::detect_sensitive(content);
        assert!(detected.contains(&SensitiveType::Token));
    }

    #[test]
    fn test_detect_credit_card() {
        let content = "4111111111111111";
        let detected = PrivacyGuard::detect_sensitive(content);
        assert!(detected.contains(&SensitiveType::CreditCard));
    }

    #[test]
    fn test_detect_ssn() {
        let content = "123-45-6789";
        let detected = PrivacyGuard::detect_sensitive(content);
        assert!(detected.contains(&SensitiveType::Ssn));
    }

    #[test]
    fn test_detect_id_card() {
        let content = "110101199001011234";
        let detected = PrivacyGuard::detect_sensitive(content);
        assert!(detected.contains(&SensitiveType::IdCard));
    }

    #[test]
    fn test_detect_private_key() {
        let content = "-----BEGIN RSA PRIVATE KEY-----\nMIIEpAIBAAKCAQ\n-----END RSA PRIVATE KEY-----";
        let detected = PrivacyGuard::detect_sensitive(content);
        assert!(detected.contains(&SensitiveType::PrivateKey));
    }

    #[test]
    fn test_redact_password() {
        let content = "password: MySecret123!";
        let result = PrivacyGuard::redact(content);
        assert!(result.has_sensitive);
        assert!(!result.redacted_content.contains("MySecret123!"));
    }

    #[test]
    fn test_redact_non_sensitive() {
        let content = "这是一段普通文本";
        let result = PrivacyGuard::redact(content);
        assert!(!result.has_sensitive);
        assert_eq!(result.redacted_content, content);
    }

    #[test]
    fn test_is_sensitive() {
        assert!(PrivacyGuard::is_sensitive("password: test123"));
        assert!(!PrivacyGuard::is_sensitive("普通文本内容"));
    }
}
