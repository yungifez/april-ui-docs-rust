#[tokio::test]
async fn every_documentation_example_renders() {
    let application = april_ui_docs_rust::builder().create();
    let mut failures = Vec::new();
    for name in april_ui_rust::COMPONENTS {
        let result = application
            .scope(async || april_ui_docs_rust::page(name).render())
            .await;
        match result {
            Err(error) => failures.push(format!("{name}: {error:?}")),
            Ok(html) => {
                assert!(html.as_str().contains("data-preview"), "{name}");
                assert!(html.as_str().contains("id=\"example-code\""), "{name}");
            }
        }
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
}
