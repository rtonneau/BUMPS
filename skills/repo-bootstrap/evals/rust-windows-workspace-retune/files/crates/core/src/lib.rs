//! Instrument frames.

/// Sum of the bytes of a frame, as the instrument checks it.
pub fn checksum(frame: &[u8]) -> u8 {
    frame.iter().fold(0u8, |a, b| a.wrapping_add(*b))
}

#[cfg(test)]
mod tests {
    #[test]
    fn checksum_wraps() {
        assert_eq!(super::checksum(&[200, 100]), 44);
    }
}
