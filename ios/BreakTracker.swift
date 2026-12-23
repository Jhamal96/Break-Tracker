import SwiftUI
import UIKit
import WebKit

@main
struct BreakTrackerApp: App {

    var body: some Scene {
        WindowGroup {
            TabView {
                Tab("MA / ZIP", systemImage: "stopwatch") {
                    Tracker(page: "index")
                }
                Tab("Kitt", systemImage: "car") {
                    Tracker(page: "kitt")
                }
            }
            .tint(Color(red: 79/255, green: 70/255, blue: 229/255))
        }
    }
}

struct Tracker: UIViewRepresentable {
    let page: String

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        let controller = config.userContentController
        controller.addUserScript(WKUserScript(source: """
            document.documentElement.classList.add('native-tabs');
            document.querySelector('.tracker-download')?.setAttribute('href','https://tracker.ajdapp.org/download');
            """, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        let view = WKWebView(frame: .zero, configuration: config)
        view.navigationDelegate = context.coordinator
        view.uiDelegate = context.coordinator
        guard let url = Bundle.main.url(forResource: page, withExtension: "html", subdirectory: "Preview") else {
            preconditionFailure("Run sh prepare.sh to bundle the tracker pages")
        }
        view.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}

    @MainActor
    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        func webView(_ view: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if let url = action.request.url, url.isFileURL {
                decisionHandler(.allow)
                return
            }
            if let url = action.request.url, url.absoluteString == "https://tracker.ajdapp.org/download" {
                UIApplication.shared.open(url)
            }
            decisionHandler(.cancel)
        }

        func webView(_ view: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                     initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
            present(view, message, confirm: true, done: completionHandler)
        }

        func webView(_ view: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                     initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
            present(view, message, confirm: false) { _ in completionHandler() }
        }

        private func present(_ view: WKWebView, _ message: String, confirm: Bool, done: @escaping (Bool) -> Void) {
            guard var host = view.window?.rootViewController else { done(false); return }
            while let child = host.presentedViewController { host = child }
            let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            if confirm { alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in done(false) }) }
            alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in done(true) })
            host.present(alert, animated: true)
        }
    }
}
