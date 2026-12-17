//! Counts words in text.

use std::collections::HashMap;

/// Word counts, lowercased.
pub fn count_words(text: &str) -> HashMap<String, usize> {
    let mut counts = HashMap::new();
    for word in text.split_whitespace() {
        *counts.entry(word.to_lowercase()).or_insert(0) += 1;
    }
    counts
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn counts_repeated_words() {
        let c = count_words("a b A");
        assert_eq!(c["a"], 2);
        assert_eq!(c["b"], 1);
    }
}
