use april_ui_rust::{AprilUi, COMPONENTS};
use laravel::{Application, foundation::ApplicationBuilder, view::View};
use serde_json::json;
include!(concat!(env!("OUT_DIR"), "/examples.rs"));

pub fn page(name: &str) -> View {
    let code = EXAMPLES
        .iter()
        .find(|(key, _)| *key == name)
        .map(|(_, code)| *code)
        .unwrap_or("");
    laravel::view(
        "docs::page",
        json!({
            "component_name": name,
            "title": name.split('-').map(|word| { let mut chars = word.chars(); chars.next().unwrap().to_uppercase().collect::<String>() + chars.as_str() }).collect::<Vec<_>>().join(" "),
            "components": COMPONENTS,
            "example_code": code,
            "description": description(name),
            "has_editor": name == "editor",
        }),
    )
}

pub fn builder() -> ApplicationBuilder {
    Application::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .with_providers(|providers| { providers.add(AprilUi); })
        .with_views(|views, _| { views.namespace("docs", laravel::embed!("resources/views")); })
        .with_routing(|routing, _| {
            routing.assets("docs", laravel::embed!("public"));
            routing.web(|route| {
                route.get("/", || async { page("button") });
                route.get("/installation", || async {
                    laravel::view("docs::installation", json!({"component_name":"installation", "title":"Installation", "components":COMPONENTS, "has_editor":false}))
                });
                for &name in COMPONENTS {
                    route.get(&format!("/components/{name}"), move || async move { page(name) });
                }
            });
        })
}

fn description(name: &str) -> &'static str {
    if name.starts_with("sidebar") {
        return "Compose a responsive navigation sidebar with shared collapse state.";
    }
    if name.starts_with("alert-dialog") {
        return "Ask for a decision in a focused modal with explicit action and cancel controls.";
    }
    match name.split('-').next().unwrap_or(name) {
        "accordion" => {
            "Organize related content into expandable sections with keyboard navigation."
        }
        "alert" => "Display an important message, with optional dismissal and timeout behavior.",
        "attachment" => "Show a file, its processing state, and the actions available for it.",
        "avatar" => "Represent a person with an image and a fallback when the image cannot load.",
        "badge" => "Add a compact status or category label.",
        "banner" => "Show a dismissible announcement above or below your content.",
        "breadcrumb" => "Help people understand their location within a navigation hierarchy.",
        "bubble" => "Present conversation content with alignment, variants, and reactions.",
        "button" => "Trigger an action or follow a link, with variants for emphasis and intent.",
        "calendar" => {
            "Choose dates with keyboard navigation, range selection, and multiple selection."
        }
        "card" => "Group a title, description, content, and footer in one surface.",
        "carousel" => "Browse a sequence of slides with buttons or keyboard controls.",
        "chart" => "Visualize data with an accessible SVG chart or compose simple bars.",
        "checkbox" => "Select a boolean option with a native form input.",
        "collapsible" => "Reveal or hide a section of content from a trigger.",
        "combobox" => "Search a list of options and submit the selected value.",
        "command" => "Filter and navigate commands from a searchable list.",
        "context" => "Open a contextual action menu with a right-click or keyboard shortcut.",
        "data" => {
            "Display tabular data with client-side search, sorting, selection, and pagination."
        }
        "date" => "Choose a date from a popover calendar and synchronize a form field.",
        "dialog" => "Open a modal with focus trapping, accessible labels, and optional dismissal.",
        "dropdown" => "Open a keyboard-accessible action menu with nested submenus.",
        "editor" => "Edit rich text with an optional TipTap bundle and a configurable toolbar.",
        "input" => "Collect a form value, with optional labeling and validation feedback.",
        "label" => "Give a form control a visible, associated label.",
        "loading" => "Indicate that content or an action is loading.",
        "native" => "Choose an option with a styled native select control.",
        "popover" => "Show contextual content anchored to its trigger.",
        "select" => "Choose one or more options with a custom list and native form values.",
        "separator" => "Separate adjacent groups of content horizontally or vertically.",
        "sheet" => "Open a focused panel from an edge of the viewport.",
        "skeleton" => "Show a temporary shape while content loads.",
        "slider" => "Adjust a numeric value with a native range input.",
        "steps" => "Show completed, current, and upcoming steps in a process.",
        "switch" => "Toggle a setting and synchronize its native checkbox value.",
        "tabs" => "Switch between related panels with automatic or manual keyboard activation.",
        "textarea" => "Collect a multiline text value.",
        "tooltip" => "Reveal a short description when a trigger is hovered or focused.",
        _ => "A small supporting element for composing April UI components.",
    }
}
