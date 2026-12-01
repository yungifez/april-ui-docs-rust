use april_ui_rust::{AprilUi, COMPONENTS};
use laravel::time::{Dates, ToSpan};
use laravel::{Application, foundation::ApplicationBuilder, view::View};
use serde_json::{Value, json};
use std::sync::LazyLock;

static PAGES: LazyLock<Value> = LazyLock::new(|| {
    serde_json::from_str(include_str!("../resources/content/pages.json"))
        .expect("valid built page metadata")
});
static GROUPS: LazyLock<Value> = LazyLock::new(|| {
    serde_json::from_str(include_str!("../resources/content/navigation.json"))
        .expect("valid navigation")
});
static CODES: LazyLock<Value> = LazyLock::new(|| {
    serde_json::from_str(include_str!("../resources/content/code.json"))
        .expect("valid built example sources")
});
static HIGHLIGHTS: LazyLock<Value> = LazyLock::new(|| {
    serde_json::from_str(include_str!("../resources/content/highlights.json"))
        .expect("valid built highlighting")
});

pub fn pages() -> &'static [Value] {
    PAGES.as_array().expect("page list")
}
pub fn preview_names() -> Vec<String> {
    CODES
        .as_object()
        .expect("example sources")
        .keys()
        .filter(|name| !name.starts_with("block-"))
        .cloned()
        .collect()
}

fn data(slug: &str, title: &str, description: &str) -> Value {
    let links: Vec<&Value> = GROUPS
        .as_array()
        .expect("navigation groups")
        .iter()
        .flat_map(|group| group["links"].as_array().expect("group links"))
        .collect();
    let search: Vec<Value> = pages().iter().map(|page| json!({"title":page["title"], "description":page["description"], "url":format!("/docs/0.1.0/{}", page["slug"].as_str().unwrap_or(""))})).collect();
    let dates: serde_json::Map<String, Value> = [-365, -30, -10, -1, 0, 1, 7, 10, 14, 30, 365]
        .into_iter()
        .map(|days| {
            (
                days.to_string(),
                json!(laravel::now().plus(days.days()).format("%Y-%m-%d")),
            )
        })
        .collect();
    json!({"title":title,"description":description,"groups":*GROUPS,"links":links,"searchIndex":search,"docsVersion":"0.1.0", "current_path":format!("/docs/0.1.0/{slug}"),"dates":dates,"has_editor":slug=="components/editor"})
}

pub fn page(slug: &str) -> View {
    let meta = pages()
        .iter()
        .find(|page| page["slug"].as_str() == Some(slug))
        .expect("registered documentation page");
    laravel::view(
        meta["view"].as_str().expect("page view"),
        data(
            slug,
            meta["title"].as_str().unwrap_or(""),
            meta["description"].as_str().unwrap_or(""),
        ),
    )
}

fn component_page(name: &str) -> View {
    let slug = format!("components/{name}");
    if pages()
        .iter()
        .any(|page| page["slug"].as_str() == Some(&slug))
    {
        return page(&slug);
    }
    let parent = pages()
        .iter()
        .filter_map(|page| page["slug"].as_str())
        .filter(|slug| slug.starts_with("components/"))
        .filter(|slug| name.starts_with(&format!("{}-", slug.trim_start_matches("components/"))))
        .max_by_key(|slug| slug.len())
        .unwrap_or("components/button");
    page(parent)
}

pub fn builder() -> ApplicationBuilder {
    Application::configure()
        .with_providers(|providers| {
            providers.add(AprilUi);
        })
        .with_views(|views, _| {
            views.namespace("docs", laravel::embed!("resources/views"));
            views.minijinja(|environment| {
                environment.add_function("docs_source", |name: String| {
                    CODES[&name]["code"].as_str().unwrap_or("").to_owned()
                });
                environment.add_function("docs_code_title", |name: String| {
                    CODES[&name]["title"]
                        .as_str()
                        .unwrap_or("Component Code")
                        .to_owned()
                });
                environment.add_function("docs_highlight", |name: String, dark: bool| {
                    laravel::view::minijinja::Value::from_safe_string(
                        HIGHLIGHTS[&name][if dark { "dark" } else { "light" }]
                            .as_str()
                            .unwrap_or("")
                            .to_owned(),
                    )
                });
            });
        })
        .with_routing(|routing, _| {
            routing.assets("docs", laravel::embed!("public"));
            routing.web(|route| {
                route.get("/", || async { page("components/button") });
                route.get("/docs", || async { page("") });
                route.get("/docs/0.1.0", || async { page("") });
                route.get("/installation", || async { page("installation") });
                for record in pages() {
                    let slug = record["slug"].as_str().expect("page slug").to_owned();
                    if slug.is_empty() {
                        continue;
                    }
                    route.get(&format!("/docs/0.1.0/{slug}"), move || {
                        let slug = slug.clone();
                        async move { page(&slug) }
                    });
                }
                for &name in COMPONENTS {
                    route.get(&format!("/components/{name}"), move || async move {
                        component_page(name)
                    });
                }
                for name in preview_names() {
                    route.get(&format!("/previews/{name}"), move || {
                        let name = name.clone();
                        async move {
                            let mut data = data("", "Component preview", "");
                            data["preview_name"] = json!(name);
                            data["has_editor"] = json!(name.starts_with("editor"));
                            laravel::view("docs::preview-frame", data)
                        }
                    });
                }
            });
        })
}
