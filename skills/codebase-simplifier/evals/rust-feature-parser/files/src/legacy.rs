//! The v1 input format, kept for clients that still send it.

use crate::{ParseError, MAX_TAG_LEN};

/// Parse a v1 tag list: an optional `tags:` prefix, then tags separated by `;`.
///
/// Tags are normalized exactly as by [`crate::parse`].
pub fn parse_legacy(input: &str) -> Result<Vec<String>, ParseError> {
    let body = input.trim_start();
    let body = match body.get(..5) {
        Some(prefix) if prefix.eq_ignore_ascii_case("tags:") => &body[5..],
        _ => body,
    };
    if body.trim().is_empty() {
        return Err(ParseError::NoTags);
    }
    let mut tags: Vec<String> = Vec::new();
    for (index, raw) in body.split(';').enumerate() {
        // Same normalization as the default parser.
        let mut tag = String::new();
        for word in raw.split_whitespace() {
            if !tag.is_empty() {
                tag.push(' ');
            }
            tag.push_str(&word.to_lowercase());
        }
        if tag.is_empty() {
            return Err(ParseError::EmptyTag { index });
        }
        if let Some(ch) = tag
            .chars()
            .find(|c| !(c.is_alphanumeric() || *c == ' ' || *c == '-' || *c == '_'))
        {
            return Err(ParseError::InvalidChar { index, ch });
        }
        let len = tag.chars().count();
        if len > MAX_TAG_LEN {
            return Err(ParseError::TooLong { index, len });
        }
        if !tags.contains(&tag) {
            tags.push(tag);
        }
    }
    Ok(tags)
}
