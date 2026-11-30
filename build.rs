use std::{env, fs, path::PathBuf};
fn main() {
    println!("cargo:rerun-if-changed=resources/views/examples");
    let mut entries = fs::read_dir("resources/views/examples")
        .unwrap()
        .map(|e| e.unwrap().path())
        .collect::<Vec<_>>();
    entries.sort();
    let mut generated = String::from("pub const EXAMPLES: &[(&str, &str)] = &[\n");
    for path in entries {
        if path.extension().and_then(|s| s.to_str()) != Some("html") {
            continue;
        }
        let name = path.file_stem().unwrap().to_str().unwrap();
        let code = fs::read_to_string(&path).unwrap();
        generated.push_str(&format!("({name:?}, {code:?}),\n"));
    }
    generated.push_str("];\n");
    fs::write(
        PathBuf::from(env::var("OUT_DIR").unwrap()).join("examples.rs"),
        generated,
    )
    .unwrap();
}
