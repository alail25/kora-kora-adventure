// Jendela konsol tidak dibuka di Windows versi rilis.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    kora_kora_lib::run()
}
