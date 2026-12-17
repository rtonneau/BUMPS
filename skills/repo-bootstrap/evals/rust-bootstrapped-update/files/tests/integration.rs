#[test]
fn empty_text_has_no_words() {
    assert!(tally::count_words("").is_empty());
}
