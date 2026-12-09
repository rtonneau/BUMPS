//! Parse tag lists into normalized tags.
//!
//! The default format is a comma-separated list: `"Rust, Web  Dev ,cli"`.
//! With the `legacy-input` feature, [`parse_legacy`] also accepts the v1
//! format: `"tags: Rust; Web Dev; cli"`.

use std::fmt;

#[cfg(feature = "legacy-input")]
mod legacy;
#[cfg(feature = "legacy-input")]
pub use legacy::parse_legacy;

/// Longest tag accepted, in characters, after normalization.
pub const MAX_TAG_LEN: usize = 32;

/// Why a tag list was rejected. `index` is the 0-based position of the tag.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ParseError {
    /// The input holds no tag at all.
    NoTags,
    /// A tag is empty once whitespace is removed.
    EmptyTag { index: usize },
    /// A tag is longer than [`MAX_TAG_LEN`].
    TooLong { index: usize, len: usize },
    /// A tag contains a character other than a letter, digit, space, `-` or `_`.
    InvalidChar { index: usize, ch: char },
}

impl fmt::Display for ParseError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ParseError::NoTags => write!(f, "no tags"),
            ParseError::EmptyTag { index } => write!(f, "tag {index} is empty"),
            ParseError::TooLong { index, len } => {
                write!(f, "tag {index} is {len} characters (max {MAX_TAG_LEN})")
            }
            ParseError::InvalidChar { index, ch } => {
                write!(f, "tag {index} contains invalid character {ch:?}")
            }
        }
    }
}

impl std::error::Error for ParseError {}

/// Parse a comma-separated tag list.
///
/// Each tag is trimmed, inner runs of whitespace collapse to one space, and
/// letters are lowercased. Duplicate tags are kept once, in first-seen order.
pub fn parse(input: &str) -> Result<Vec<String>, ParseError> {
    if input.trim().is_empty() {
        return Err(ParseError::NoTags);
    }
    let mut tags: Vec<String> = Vec::new();
    for (index, raw) in input.split(',').enumerate() {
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
