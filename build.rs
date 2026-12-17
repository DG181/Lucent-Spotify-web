use std::env;
use std::path::PathBuf;
use std::process::Command;

fn main() {
    println!("cargo:rerun-if-changed=windows/spotify.rc");
    println!("cargo:rerun-if-changed=windows/spotify.ico");

    if env::var("CARGO_CFG_WINDOWS").is_ok() {
        let out_dir = PathBuf::from(env::var("OUT_DIR").expect("OUT_DIR not set"));
        let res_obj = out_dir.join("spotify_icon.o");
        let windres = env::var("WINDRES").unwrap_or_else(|_| "windres".to_string());
        let status = Command::new(&windres)
            .args([
                "-i",
                "windows/spotify.rc",
                "-O",
                "coff",
                "-o",
                res_obj.to_str().expect("valid OUT_DIR path"),
            ])
            .status();

        match status {
            Ok(s) if s.success() => {
                println!("cargo:rustc-link-arg={}", res_obj.display());
            }
            Ok(s) => panic!("windres failed with exit status: {s}"),
            Err(err) => panic!("Failed to invoke `{windres}` for Windows EXE icon: {err}"),
        }
    }
}
