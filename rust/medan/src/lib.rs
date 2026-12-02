//! Mesin dunia Kora-Kora, ditulis di Rust dan dijalankan sebagai WebAssembly.
//!
//! Isinya terjemahan langsung dari `modulMedan()` di JavaScript: tinggi tanah pulau-pulau
//! Maluku Utara (skala asli, 1 satuan = 1 meter), warna tanah, potongan medan dengan normal
//! dan "rok" tepi, serta gambar peta. Rumusnya sengaja dibuat sama persis dengan versi
//! JavaScript supaya medan yang digambar dan tanah yang dipijak pemain tetap cocok.
//!
//! Antarmuka ke JavaScript memakai fungsi `extern "C"` sederhana: hasil ditulis ke penyangga
//! di memori WebAssembly, lalu JavaScript membaca alamat dan panjangnya.

use std::f64::consts::PI;

const LAT0: f64 = 0.79;
const LON0: f64 = 127.36;

fn ke_peta(lat: f64, lon: f64) -> [f64; 2] {
    [(lon - LON0) * 111320.0, -(lat - LAT0) * 110570.0]
}

fn floor(x: f64) -> f64 {
    x.floor()
}

pub fn h2(x: f64, z: f64) -> f64 {
    let s = (x * 127.1 + z * 311.7).sin() * 43758.5453;
    s - floor(s)
}

pub fn n2(x: f64, z: f64) -> f64 {
    let ix = floor(x);
    let iz = floor(z);
    let mut fx = x - ix;
    let mut fz = z - iz;
    fx = fx * fx * (3.0 - 2.0 * fx);
    fz = fz * fz * (3.0 - 2.0 * fz);
    let a = h2(ix, iz);
    let b = h2(ix + 1.0, iz);
    let c = h2(ix, iz + 1.0);
    let d = h2(ix + 1.0, iz + 1.0);
    a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz
}

pub fn fbm(mut x: f64, mut z: f64, o: u32) -> f64 {
    let (mut s, mut a, mut t) = (0.0, 0.5, 0.0);
    for _ in 0..o {
        s += n2(x, z) * a;
        t += a;
        x = x * 2.03 + 17.1;
        z = z * 2.03 + 5.7;
        a *= 0.5;
    }
    s / t
}

fn ridge(mut x: f64, mut z: f64, o: u32) -> f64 {
    let (mut s, mut a, mut t, mut w) = (0.0, 0.5, 0.0, 1.0f64);
    for _ in 0..o {
        let mut r = 1.0 - (n2(x, z) * 2.0 - 1.0).abs();
        r *= r * w;
        w = (r * 1.6).min(1.0);
        s += r * a;
        t += a;
        x = x * 2.07 + 3.3;
        z = z * 2.07 + 9.1;
        a *= 0.5;
    }
    s / t
}

fn hal(u: f64) -> f64 {
    let u = if u < 0.0 { 0.0 } else if u > 1.0 { 1.0 } else { u };
    u * u * (3.0 - 2.0 * u)
}

struct Puncak {
    x: f64,
    z: f64,
    h: f64,
    r: f64,
    kawah: bool,
}

struct Pulau {
    poli: Vec<[f64; 2]>,
    puncak: Vec<Puncak>,
    bukit: f64,
    c: [f64; 2],
    lekuk: f64,
    benih: f64,
    min: [f64; 2],
    max: [f64; 2],
    batas: f64,
}

fn pulau_bulat(nomor: usize, lat: f64, lon: f64, r_km: f64, puncak_m: f64, p: Option<(f64, f64)>, lekuk: Option<f64>) -> Pulau {
    let c = ke_peta(lat, lon);
    let r = r_km * 1000.0;
    let f1 = h2(lat * 9.0, lon * 7.0) * 6.0;
    let f2 = h2(lon * 5.0, lat * 3.0) * 6.0;
    let mut poli = Vec::with_capacity(40);
    for i in 0..40 {
        let a = i as f64 / 40.0 * PI * 2.0;
        let k = 1.0 + 0.09 * (3.0 * a + f1).sin() + 0.05 * (5.0 * a + f2).sin();
        poli.push([c[0] + a.cos() * r * k, c[1] + a.sin() * r * k]);
    }
    let pk = match p {
        Some((la, lo)) => ke_peta(la, lo),
        None => c,
    };
    let puncak = if puncak_m > 0.0 {
        vec![Puncak { x: pk[0], z: pk[1], h: puncak_m, r: r * 1.12, kawah: puncak_m > 1000.0 }]
    } else {
        Vec::new()
    };
    Pulau { poli, puncak, bukit: 0.0, c, lekuk: lekuk.unwrap_or((r * 0.12).min(700.0)), benih: nomor as f64 * 3.7, min: [0.0; 2], max: [0.0; 2], batas: 0.0 }
}

fn pulau_poli(nomor: usize, titik: &[[f64; 2]], puncak: &[[f64; 4]], bukit: f64, lekuk: f64) -> Pulau {
    let poli: Vec<[f64; 2]> = titik.iter().map(|t| ke_peta(t[0], t[1])).collect();
    let puncak = puncak
        .iter()
        .map(|p| {
            let c = ke_peta(p[0], p[1]);
            Puncak { x: c[0], z: c[1], h: p[2], r: p[3] * 1000.0, kawah: false }
        })
        .collect();
    Pulau { poli, puncak, bukit, c: [f64::NAN; 2], lekuk, benih: nomor as f64 * 3.7, min: [0.0; 2], max: [0.0; 2], batas: 0.0 }
}

fn daftar_pulau() -> Vec<Pulau> {
    let mut p = vec![
        pulau_bulat(0, 0.80, 127.335, 5.8, 1715.0, None, None),          // Ternate
        pulau_bulat(1, 0.885, 127.318, 1.5, 630.0, None, None),          // Hiri
        pulau_bulat(2, 0.733, 127.378, 0.85, 250.0, None, None),         // Maitara
        pulau_bulat(3, 0.675, 127.41, 6.1, 1730.0, Some((0.66, 127.40)), None), // Tidore
        pulau_bulat(4, 0.57, 127.405, 1.2, 300.0, None, None),           // Mare
        pulau_bulat(5, 0.46, 127.42, 2.8, 950.0, None, None),            // Moti
        pulau_bulat(6, 0.33, 127.40, 4.0, 1357.0, None, None),           // Makian
        pulau_bulat(7, 2.075, 128.163, 0.45, 0.0, None, Some(60.0)),     // Dodola Besar
        pulau_bulat(8, 2.083, 128.176, 0.3, 0.0, None, Some(40.0)),      // Dodola Kecil
        pulau_poli(
            9,
            &[
                [2.25, 127.92], [2.05, 128.05], [1.80, 128.05], [1.60, 127.98], [1.20, 127.95], [1.10, 128.05], [1.40, 128.30],
                [1.45, 128.65], [1.30, 128.70], [1.05, 128.30], [0.85, 128.20], [0.75, 128.55], [0.40, 128.90], [0.30, 128.75],
                [0.55, 128.30], [0.45, 128.0], [0.20, 127.95], [-0.30, 128.20], [-0.80, 128.35], [-0.85, 128.15], [-0.30, 127.85],
                [0.20, 127.75], [0.45, 127.68], [0.75, 127.58], [0.95, 127.54], [1.10, 127.47], [1.35, 127.50], [1.60, 127.55],
                [1.90, 127.72],
            ],
            &[
                [1.08, 127.53, 1100.0, 8.0], [1.38, 127.57, 1630.0, 10.0], [0.95, 127.64, 900.0, 8.0], [0.55, 127.72, 1000.0, 10.0],
                [1.85, 127.86, 1150.0, 12.0], [1.33, 128.45, 900.0, 12.0], [0.62, 128.55, 800.0, 12.0], [-0.4, 128.1, 1000.0, 12.0],
            ],
            420.0,
            2600.0,
        ), // Halmahera
        pulau_poli(
            10,
            &[[2.62, 128.25], [2.62, 128.55], [2.45, 128.78], [2.20, 128.72], [2.02, 128.45], [2.00, 128.25], [2.20, 128.18], [2.45, 128.17]],
            &[[2.35, 128.45, 1250.0, 14.0]],
            320.0,
            1800.0,
        ), // Morotai
        pulau_poli(
            11,
            &[[-0.35, 127.45], [-0.45, 127.72], [-0.75, 127.78], [-0.92, 127.55], [-0.70, 127.35], [-0.45, 127.35]],
            &[[-0.62, 127.58, 2111.0, 12.0]],
            320.0,
            1600.0,
        ), // Bacan
    ];
    for pl in p.iter_mut() {
        let mut mn = [1e9f64, 1e9];
        let mut mx = [-1e9f64, -1e9];
        for t in &pl.poli {
            mn[0] = mn[0].min(t[0]);
            mn[1] = mn[1].min(t[1]);
            mx[0] = mx[0].max(t[0]);
            mx[1] = mx[1].max(t[1]);
        }
        pl.min = mn;
        pl.max = mx;
        if pl.c[0].is_nan() {
            pl.c = [(mn[0] + mx[0]) / 2.0, (mn[1] + mx[1]) / 2.0];
        }
        pl.batas = pl.lekuk + 1500.0;
    }
    p
}

fn jarak_tepi(poli: &[[f64; 2]], x: f64, z: f64) -> f64 {
    let mut dmin = 1e18f64;
    let mut dalam = false;
    let n = poli.len();
    let mut j = n - 1;
    for i in 0..n {
        let (ax, az, bx, bz) = (poli[j][0], poli[j][1], poli[i][0], poli[i][1]);
        if ((az > z) != (bz > z)) && (x < (bx - ax) * (z - az) / (bz - az) + ax) {
            dalam = !dalam;
        }
        let (ex, ez) = (bx - ax, bz - az);
        let mut u = ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez);
        u = if u < 0.0 { 0.0 } else if u > 1.0 { 1.0 } else { u };
        let dx = x - (ax + ex * u);
        let dz = z - (az + ez * u);
        let d = dx * dx + dz * dz;
        if d < dmin {
            dmin = d;
        }
        j = i;
    }
    let dmin = dmin.sqrt();
    if dalam { dmin } else { -dmin }
}

pub struct Dunia {
    pulau: Vec<Pulau>,
    angus: [f64; 2],
    tolire: [f64; 2],
    sulamadaha: [f64; 2],
    /// tapak bangunan yang diratakan: [x, z, setengah lebar, setengah dalam, sudut, tinggi]
    datar: Vec<[f64; 6]>,
}

const PASIR: [f64; 3] = [0.78, 0.71, 0.55];
const PASIRHITAM: [f64; 3] = [0.33, 0.30, 0.27];
const HUTAN: [f64; 3] = [0.14, 0.28, 0.1];
const HUTAN2: [f64; 3] = [0.24, 0.37, 0.14];
const KEBUN: [f64; 3] = [0.29, 0.39, 0.15];
const SEMAK: [f64; 3] = [0.33, 0.35, 0.21];
const BATU: [f64; 3] = [0.34, 0.31, 0.28];
const ABU: [f64; 3] = [0.45, 0.42, 0.38];
const LAVA: [f64; 3] = [0.09, 0.085, 0.08];
const DASAR: [f64; 3] = [0.62, 0.6, 0.5];
const HUTAN3: [f64; 3] = [0.1, 0.24, 0.12];
const KERING: [f64; 3] = [0.45, 0.42, 0.22];
const BATU2: [f64; 3] = [0.42, 0.37, 0.31];

fn campur(a: [f64; 3], b: [f64; 3], t: f64) -> [f64; 3] {
    [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}

impl Dunia {
    pub fn baru() -> Dunia {
        Dunia {
            pulau: daftar_pulau(),
            angus: ke_peta(0.842, 127.372),
            tolire: ke_peta(0.836, 127.313),
            sulamadaha: ke_peta(0.86, 127.322),
            datar: Vec::new(),
        }
    }

    fn jarak_pantai(&self, p: &Pulau, x: f64, z: f64) -> f64 {
        let w1 = fbm(x * 0.00032 + p.benih, z * 0.00032, 3) - 0.5;
        let w2 = fbm(x * 0.00032 + 7.3, z * 0.00032 + p.benih, 3) - 0.5;
        jarak_tepi(&p.poli, x + w1 * p.lekuk * 2.0, z + w2 * p.lekuk * 2.0) + (fbm(x * 0.0025, z * 0.0025, 3) - 0.5) * p.lekuk * 0.35
    }

    fn tinggi_pulau(&self, p: &Pulau, x: f64, z: f64) -> f64 {
        if x < p.min[0] - p.batas || x > p.max[0] + p.batas || z < p.min[1] - p.batas || z > p.max[1] + p.batas {
            return -200.0;
        }
        let d = self.jarak_pantai(p, x, z);
        if d < 0.0 {
            return (-2.0 + d * 0.05).max(-160.0);
        }
        let mut h = 1.1 + d.min(50.0) * 0.06 + (d - 50.0).min(900.0).max(0.0) * 0.011;
        if p.bukit != 0.0 {
            h += ridge(x * 0.00042 + p.benih, z * 0.00042, 5) * p.bukit * hal(d / 3500.0)
                + (fbm(x * 0.0012, z * 0.0012, 3) - 0.45) * p.bukit * 0.35 * hal(d / 2000.0);
        }
        for pk in &p.puncak {
            let dx = x - pk.x;
            let dz = z - pk.z;
            let dist = (dx * dx + dz * dz).sqrt();
            let q = 1.0 - dist / pk.r;
            if q <= 0.0 {
                continue;
            }
            let sudut = dz.atan2(dx);
            let alur = n2(sudut * 7.0 + pk.x * 0.001, dist * 0.0016) * 0.6 + n2(sudut * 19.0, dist * 0.004) * 0.4;
            let mut kerucut = pk.h * q.powf(1.75) * (0.86 + 0.28 * alur) + ridge(x * 0.0011, z * 0.0011, 3) * pk.h * 0.07 * q;
            if pk.kawah && q > 0.975 {
                kerucut -= (q - 0.975) / 0.025 * pk.h * 0.045;
            }
            h = h.max(kerucut * hal(d / 250.0) + h * (1.0 - hal(d / 250.0)));
        }
        h += (fbm(x * 0.018, z * 0.018, 3) - 0.5) * 5.0 * hal(d / 60.0);
        let (tx, tz) = (x - self.tolire[0], z - self.tolire[1]);
        let dt = (tx * tx + tz * tz).sqrt();
        if dt < 330.0 {
            h = h.min(6.0 + (dt / 330.0).powf(3.0) * (h - 6.0));
        }
        h
    }

    /// Tinggi tanah di titik dunia (meter). Laut dalam = -200.
    pub fn tanah(&self, x: f64, z: f64) -> f64 {
        let mut m = -200.0f64;
        for p in &self.pulau {
            let v = self.tinggi_pulau(p, x, z);
            if v > m {
                m = v;
            }
        }
        for o in &self.datar {
            let dx = x - o[0];
            let dz = z - o[1];
            if dx.abs() > o[2] + o[3] + 40.0 || dz.abs() > o[2] + o[3] + 40.0 {
                continue;
            }
            let (c, s) = (o[4].cos(), o[4].sin());
            let a = (dx * c - dz * s).abs() - o[2];
            let b = (dx * s + dz * c).abs() - o[3];
            let d = a.max(b);
            if d < 30.0 {
                let w = if d <= 0.0 { 1.0 } else { 1.0 - hal(d / 30.0) };
                m = m * (1.0 - w) + o[5] * w;
            }
        }
        m
    }

    pub fn warna(&self, x: f64, z: f64, h: f64, ny: f64) -> [f64; 3] {
        let v = fbm(x * 0.0016, z * 0.0016, 2);
        let v2 = n2(x * 0.025, z * 0.025);
        let (ax, az) = (x - self.angus[0], z - self.angus[1]);
        let da = (ax * ax + az * az).sqrt();
        if h < 0.0 {
            return campur(DASAR, [0.2, 0.32, 0.3], (-h / 12.0).min(1.0));
        }
        if da < 900.0 + v * 600.0 && h < 450.0 {
            return campur(LAVA, BATU, v2 * 0.25);
        }
        let mut hitam = false;
        for p in self.pulau.iter().take(7) {
            // pasir hitam hanya di pulau gunung api; Maitara dan Mare berpasir putih
            if !p.puncak.is_empty() && p.puncak[0].h > 600.0 {
                let dd = (x - p.c[0]).abs() + (z - p.c[1]).abs();
                if dd < 9000.0 {
                    hitam = true;
                }
            }
        }
        let (sx, sz) = (x - self.sulamadaha[0], z - self.sulamadaha[1]);
        if (sx * sx + sz * sz).sqrt() < 700.0 {
            hitam = true;
        }
        if h < 3.2 + v2 * 1.5 && ny > 0.8 {
            let o = campur(if hitam { PASIRHITAM } else { PASIR }, KEBUN, ((h - 2.4) / 2.5).max(0.0) * 0.6);
            // pasir basah lebih gelap di dekat air
            let basah = 1.0 - hal((h - 0.6) / 1.0);
            return [o[0] * (1.0 - 0.28 * basah), o[1] * (1.0 - 0.28 * basah), o[2] * (1.0 - 0.24 * basah)];
        }
        let mut t = campur(HUTAN, HUTAN2, v);
        // rimbun hutan tua: petak hijau tua kebiruan
        t = campur(t, HUTAN3, hal((fbm(x * 0.0005 + 3.1, z * 0.0005, 2) - 0.52) / 0.12) * 0.65);
        if h < 120.0 {
            t = campur(KEBUN, t, hal(h / 120.0) * 0.7 + v2 * 0.3);
        }
        // padang rumput kering di dataran rendah
        if h < 400.0 {
            t = campur(t, KERING, hal((v2 - 0.72) / 0.12) * (1.0 - hal(h / 400.0)) * 0.55);
        }
        if h > 900.0 {
            t = campur(t, SEMAK, hal((h - 900.0) / 400.0));
        }
        if h > 1280.0 {
            t = campur(t, ABU, hal((h - 1280.0) / 250.0));
        }
        let curam = hal((0.82 - ny) / 0.2);
        // tebing berlapis: batuan bergaris mengikuti ketinggian
        let lapis = campur(BATU, BATU2, 0.5 + 0.5 * (h * 0.21 + v2 * 4.0).sin());
        let o = campur(t, if h > 1200.0 { ABU } else { lapis }, curam);
        let k = 0.9 + v2 * 0.2;
        [o[0] * k, o[1] * k, o[2] * k]
    }
}

/// Hasil satu potongan medan, siap dibaca JavaScript sebagai Float32Array/Uint16Array.
#[derive(Default)]
pub struct Petak {
    pub pos: Vec<f32>,
    pub nor: Vec<f32>,
    pub col: Vec<f32>,
    pub hh: Vec<f32>,
    pub idx: Vec<u16>,
    pub mn: f32,
    pub mx: f32,
}

impl Dunia {
    /// Satu potongan daratan: tinggi, normal, warna, dan rok tepi supaya tidak ada celah antar potongan.
    pub fn buat_petak(&self, x0: f64, z0: f64, uk: f64, res: usize) -> Petak {
        let s = uk / res as f64;
        let n = res + 3;
        // tinggi disimpan sebagai f32 seperti Float32Array di JavaScript
        let mut hgt = vec![0f32; n * n];
        for j in 0..n {
            for i in 0..n {
                hgt[j * n + i] = self.tanah(x0 + (i as f64 - 1.0) * s, z0 + (j as f64 - 1.0) * s) as f32;
            }
        }
        let nv = (res + 1) * (res + 1);
        let rok = 4 * (res + 1);
        let mut p = Petak {
            pos: vec![0.0; (nv + rok) * 3],
            nor: vec![0.0; (nv + rok) * 3],
            col: vec![0.0; (nv + rok) * 3],
            hh: vec![0.0; nv],
            idx: Vec::with_capacity(res * res * 6 + 4 * res * 6),
            mn: 1e9,
            mx: -1e9,
        };
        let hf = |k: usize| hgt[k] as f64;
        for jj in 0..=res {
            for ii in 0..=res {
                let k = jj * (res + 1) + ii;
                let a = (jj + 1) * n + ii + 1;
                let hv = hf(a);
                p.hh[k] = hv as f32;
                if (hv as f32) < p.mn {
                    p.mn = hv as f32;
                }
                if (hv as f32) > p.mx {
                    p.mx = hv as f32;
                }
                let gx = hf(a + 1) - hf(a - 1);
                let gz = hf(a + n) - hf(a - n);
                let l = (gx * gx + 4.0 * s * s + gz * gz).sqrt();
                p.pos[k * 3] = (ii as f64 * s) as f32;
                p.pos[k * 3 + 1] = hv as f32;
                p.pos[k * 3 + 2] = (jj as f64 * s) as f32;
                p.nor[k * 3] = (-gx / l) as f32;
                p.nor[k * 3 + 1] = (2.0 * s / l) as f32;
                p.nor[k * 3 + 2] = (-gz / l) as f32;
                let c = self.warna(x0 + ii as f64 * s, z0 + jj as f64 * s, hv, 2.0 * s / l);
                let lap = hf(a - 1) + hf(a + 1) + hf(a - n) + hf(a + n) - 4.0 * hv;
                let ao = if hv < 0.0 { 1.0 } else { (1.0 - (lap / (s * 1.2)).max(0.0).min(0.32)) * (0.86 + 0.14 * (2.0 * s / l)) };
                p.col[k * 3] = (c[0] * ao) as f32;
                p.col[k * 3 + 1] = (c[1] * ao) as f32;
                p.col[k * 3 + 2] = (c[2] * ao) as f32;
            }
        }
        let dalam_rok = (uk * 0.012).max(6.0) as f32;
        let hh = &p.hh;
        for j2 in 0..res {
            for i2 in 0..res {
                let a = j2 * (res + 1) + i2;
                let (b, d) = (a + 1, a + res + 1);
                let e = d + 1;
                if hh[a].max(hh[b]).max(hh[d]).max(hh[e]) < -8.0 {
                    continue;
                }
                p.idx.extend_from_slice(&[a as u16, d as u16, b as u16, b as u16, d as u16, e as u16]);
            }
        }
        // rok: tepi diturunkan sedikit
        let mut tepi = Vec::with_capacity(rok);
        for m in 0..=res {
            tepi.push(m);
        }
        for m in 0..=res {
            tepi.push(m * (res + 1) + res);
        }
        for m in (0..=res).rev() {
            tepi.push(res * (res + 1) + m);
        }
        for m in (0..=res).rev() {
            tepi.push(m * (res + 1));
        }
        let basis = nv;
        for (t, &src) in tepi.iter().enumerate() {
            let dst = basis + t;
            p.pos[dst * 3] = p.pos[src * 3];
            p.pos[dst * 3 + 1] = p.pos[src * 3 + 1] - dalam_rok;
            p.pos[dst * 3 + 2] = p.pos[src * 3 + 2];
            for c in 0..3 {
                p.nor[dst * 3 + c] = p.nor[src * 3 + c];
                p.col[dst * 3 + c] = p.col[src * 3 + c] * 0.8;
            }
        }
        for sisi in 0..4 {
            for q in 0..res {
                let t0 = sisi * (res + 1) + q;
                let (a0, a1) = (tepi[t0], tepi[t0 + 1]);
                let (b0, b1) = (basis + t0, basis + t0 + 1);
                if p.hh[a0] < -8.0 && p.hh[a1] < -8.0 {
                    continue;
                }
                p.idx.extend_from_slice(&[a0 as u16, a1 as u16, b0 as u16, a1 as u16, b1 as u16, b0 as u16]);
            }
        }
        p
    }

    /// Peta kedalaman laut (RGBA, kedalaman di kanal merah): 0 di darat, 255 pada 25 meter atau lebih.
    /// Dipakai air untuk warna jernih di perairan dangkal dan buih di garis pantai.
    pub fn buat_kedalaman(&self, x0: f64, z0: f64, w: usize, h: usize, s: f64) -> Vec<u8> {
        let mut px = vec![0u8; w * h * 4];
        for j in 0..h {
            for i in 0..w {
                let v = self.tanah(x0 + i as f64 * s, z0 + j as f64 * s) as f32 as f64;
                let d = (-v).max(0.0).min(25.0) / 25.0 * 255.0;
                let o = (j * w + i) * 4;
                px[o] = d.round_ties_even() as u8;
                px[o + 3] = 255;
            }
        }
        px
    }

    /// Gambar peta RGBA dengan warna yang sama seperti di game, laut dangkal-dalam, dan bayangan bukit.
    pub fn buat_peta(&self, x0: f64, z0: f64, w: usize, h: usize, s: f64) -> Vec<u8> {
        let mut hgt = vec![0f32; w * h];
        for j in 0..h {
            for i in 0..w {
                hgt[j * w + i] = self.tanah(x0 + i as f64 * s, z0 + j as f64 * s) as f32;
            }
        }
        let mut px = vec![0u8; w * h * 4];
        // Uint8ClampedArray: batasi 0..255 lalu bulatkan ke genap terdekat
        let jepit = |v: f64| -> u8 {
            if v.is_nan() {
                0
            } else {
                v.max(0.0).min(255.0).round_ties_even() as u8
            }
        };
        for j2 in 0..h {
            for i2 in 0..w {
                let k = j2 * w + i2;
                let v = hgt[k] as f64;
                let o = k * 4;
                let (r, g, b);
                if v < 0.0 {
                    let dd = (-v / 30.0).min(1.0);
                    let buih = 1.0 - hal(-v / 1.2);
                    let (mut rr, mut gg, mut bb) = (31.0 + (14.0 - 31.0) * dd, 158.0 + (74.0 - 158.0) * dd, 148.0 + (96.0 - 148.0) * dd);
                    rr += (215.0 - rr) * buih * 0.55;
                    gg += (236.0 - gg) * buih * 0.55;
                    bb += (230.0 - bb) * buih * 0.55;
                    r = rr;
                    g = gg;
                    b = bb;
                } else {
                    let hx = (if i2 < w - 1 { hgt[k + 1] as f64 } else { v }) - (if i2 > 0 { hgt[k - 1] as f64 } else { v });
                    let hz = (if j2 < h - 1 { hgt[k + w] as f64 } else { v }) - (if j2 > 0 { hgt[k - w] as f64 } else { v });
                    let l = (hx * hx + 4.0 * s * s + hz * hz).sqrt();
                    let cahaya = (1.0 - (hx + hz) / (s * 2.2)).min(1.3).max(0.6);
                    let c = self.warna(x0 + i2 as f64 * s, z0 + j2 as f64 * s, v, 2.0 * s / l);
                    r = c[0] * 255.0 * 1.35 * cahaya;
                    g = c[1] * 255.0 * 1.35 * cahaya;
                    b = c[2] * 255.0 * 1.35 * cahaya;
                }
                px[o] = jepit(r);
                px[o + 1] = jepit(g);
                px[o + 2] = jepit(b);
                px[o + 3] = 255;
            }
        }
        px
    }
}

// ---------------------------------------------------------------------------
// Antarmuka WebAssembly untuk JavaScript.
// Satu dunia dan satu hasil disimpan di memori; worker memanggilnya satu per satu.
// ---------------------------------------------------------------------------

static mut DUNIA: Option<Dunia> = None;
static mut PETAK: Option<Petak> = None;
static mut PETA: Vec<u8> = Vec::new();
static mut MASUK: Vec<f64> = Vec::new();

#[allow(static_mut_refs)]
fn dunia() -> &'static mut Dunia {
    unsafe { DUNIA.get_or_insert_with(Dunia::baru) }
}

#[allow(static_mut_refs)]
fn petak() -> &'static Petak {
    unsafe { PETAK.get_or_insert_with(Petak::default) }
}

/// Siapkan penyangga masukan untuk `n` angka f64 dan kembalikan alamatnya.
#[no_mangle]
#[allow(static_mut_refs)]
pub extern "C" fn siapkan_masuk(n: usize) -> *mut f64 {
    unsafe {
        MASUK.clear();
        MASUK.resize(n, 0.0);
        MASUK.as_mut_ptr()
    }
}

/// Pakai isi penyangga masukan sebagai daftar tapak bangunan (6 angka per tapak).
#[no_mangle]
#[allow(static_mut_refs)]
pub extern "C" fn atur_datar(jumlah: usize) {
    let d = dunia();
    d.datar.clear();
    unsafe {
        for i in 0..jumlah.min(MASUK.len() / 6) {
            let b = &MASUK[i * 6..i * 6 + 6];
            d.datar.push([b[0], b[1], b[2], b[3], b[4], b[5]]);
        }
    }
}

#[no_mangle]
pub extern "C" fn tanah(x: f64, z: f64) -> f64 {
    dunia().tanah(x, z)
}

/// Buat satu potongan medan. Hasilnya dibaca lewat fungsi `petak_*`.
#[no_mangle]
pub extern "C" fn buat_petak(x0: f64, z0: f64, uk: f64, res: u32) -> u32 {
    let p = dunia().buat_petak(x0, z0, uk, res as usize);
    let jumlah = p.idx.len() as u32;
    unsafe {
        PETAK = Some(p);
    }
    jumlah
}

#[no_mangle]
pub extern "C" fn petak_pos() -> *const f32 {
    petak().pos.as_ptr()
}
#[no_mangle]
pub extern "C" fn petak_nor() -> *const f32 {
    petak().nor.as_ptr()
}
#[no_mangle]
pub extern "C" fn petak_col() -> *const f32 {
    petak().col.as_ptr()
}
#[no_mangle]
pub extern "C" fn petak_hh() -> *const f32 {
    petak().hh.as_ptr()
}
#[no_mangle]
pub extern "C" fn petak_idx() -> *const u16 {
    petak().idx.as_ptr()
}
#[no_mangle]
pub extern "C" fn petak_jumlah_titik() -> u32 {
    (petak().pos.len() / 3) as u32
}
#[no_mangle]
pub extern "C" fn petak_mn() -> f32 {
    petak().mn
}
#[no_mangle]
pub extern "C" fn petak_mx() -> f32 {
    petak().mx
}

/// Buat gambar peta RGBA; alamat hasil dikembalikan, panjangnya w*h*4.
#[no_mangle]
#[allow(static_mut_refs)]
pub extern "C" fn buat_peta(x0: f64, z0: f64, w: u32, h: u32, s: f64) -> *const u8 {
    let px = dunia().buat_peta(x0, z0, w as usize, h as usize, s);
    unsafe {
        PETA = px;
        PETA.as_ptr()
    }
}

/// Buat peta kedalaman laut RGBA; alamat hasil dikembalikan, panjangnya w*h*4.
#[no_mangle]
#[allow(static_mut_refs)]
pub extern "C" fn buat_kedalaman(x0: f64, z0: f64, w: u32, h: u32, s: f64) -> *const u8 {
    let px = dunia().buat_kedalaman(x0, z0, w as usize, h as usize, s);
    unsafe {
        PETA = px;
        PETA.as_ptr()
    }
}

#[cfg(test)]
mod uji {
    use super::*;

    #[test]
    fn ternate_ada_di_peta() {
        let d = Dunia::baru();
        let c = ke_peta(0.80, 127.335);
        // puncak Gamalama tinggi, laut lepas dalam
        assert!(d.tanah(c[0], c[1]) > 1000.0);
        assert_eq!(d.tanah(c[0] - 300000.0, c[1] + 300000.0), -200.0);
    }

    #[test]
    fn petak_lengkap() {
        let d = Dunia::baru();
        let c = ke_peta(0.80, 127.335);
        let p = d.buat_petak(c[0] - 4000.0, c[1] - 4000.0, 8192.0, 32);
        assert_eq!(p.pos.len(), (33 * 33 + 4 * 33) * 3);
        assert!(!p.idx.is_empty());
        assert!(p.mx > p.mn);
    }
}
