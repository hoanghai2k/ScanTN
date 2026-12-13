// Tauri entry point
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("Lỗi khi khởi động ứng dụng Tauri");
}

fn main() {
    run();
}
