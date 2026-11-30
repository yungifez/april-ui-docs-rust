#[tokio::test]
async fn every_reference_documentation_page_renders() {
    let application = april_ui_docs_rust::builder()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .with_env("APP_DEBUG", "false")
        .create();
    let mut failures = Vec::new();
    for record in april_ui_docs_rust::pages() {
        let name = record["slug"].as_str().unwrap();
        let result = application
            .scope(async || april_ui_docs_rust::page(name).render())
            .await;
        if let Err(error) = result {
            failures.push(format!("{name}: {error:?}"));
        }
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
}
