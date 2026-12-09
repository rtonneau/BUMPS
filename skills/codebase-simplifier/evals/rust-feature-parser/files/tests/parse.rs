use taglist::{parse, ParseError};

#[test]
fn normalizes_each_tag() {
    assert_eq!(
        parse("Rust,  Web   Dev , CLI").unwrap(),
        vec!["rust", "web dev", "cli"]
    );
}

#[test]
fn keeps_first_of_duplicates() {
    assert_eq!(parse("a, B, b, A").unwrap(), vec!["a", "b"]);
}

#[test]
fn rejects_blank_input() {
    assert_eq!(parse("  \t "), Err(ParseError::NoTags));
}

#[test]
fn rejects_empty_tag() {
    assert_eq!(parse("a,,b"), Err(ParseError::EmptyTag { index: 1 }));
}

#[test]
fn rejects_invalid_character() {
    assert_eq!(
        parse("ok, c++"),
        Err(ParseError::InvalidChar { index: 1, ch: '+' })
    );
}

#[test]
fn rejects_long_tag() {
    let long = "x".repeat(33);
    assert_eq!(
        parse(&format!("a, {long}")),
        Err(ParseError::TooLong { index: 1, len: 33 })
    );
}
