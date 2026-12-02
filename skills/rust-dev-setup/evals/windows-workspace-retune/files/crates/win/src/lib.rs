//! Serial-port access. Windows only.

/// The port name the instrument uses.
#[cfg(windows)]
pub fn port_name(n: u8) -> String {
    format!(r"\.\COM{n}")
}

#[cfg(all(test, windows))]
mod tests {
    #[test]
    fn port_name_uses_the_device_namespace() {
        assert_eq!(super::port_name(3), r"\.\COM3");
    }
}
