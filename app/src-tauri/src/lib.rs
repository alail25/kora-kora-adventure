//! Aplikasi Kora-Kora: Dayung Nusantara.
//!
//! Tauri membuka game di jendela aplikasi sendiri (tanpa browser). Pembuatan pulau dan medan
//! dijalankan oleh mesin dunia Rust (`medan`) yang dibangun ke WebAssembly di dalam game.
//! Crate yang sama juga dipakai di sini, supaya aplikasi bisa menjawab tinggi tanah secara
//! native lewat perintah `tinggi_tanah` (misalnya untuk alat uji dan pengembangan).

use std::sync::OnceLock;

fn dunia() -> &'static medan::Dunia {
    static DUNIA: OnceLock<medan::Dunia> = OnceLock::new();
    DUNIA.get_or_init(medan::Dunia::baru)
}

/// Tinggi tanah (meter) di titik dunia game, dihitung oleh mesin Rust secara native.
#[tauri::command]
fn tinggi_tanah(x: f64, z: f64) -> f64 {
    dunia().tanah(x, z)
}

/// Versi aplikasi dan mesin yang dipakai, ditampilkan di Setelan.
#[tauri::command]
fn info_aplikasi() -> String {
    format!("Kora-Kora {} · Tauri · Rust", env!("CARGO_PKG_VERSION"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![tinggi_tanah, info_aplikasi])
        .run(tauri::generate_context!())
        .expect("aplikasi Kora-Kora gagal dijalankan");
}

#[cfg(test)]
mod uji {
    #[test]
    fn mesin_dunia_jalan() {
        assert!(super::tinggi_tanah(0.0, 0.0).is_finite());
    }
}
