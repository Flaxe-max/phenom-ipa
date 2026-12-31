import UIKit
import WebKit
import AVKit
import ZIPFoundation
import UniformTypeIdentifiers

@main final class Delegate: UIResponder, UIApplicationDelegate {
 var window: UIWindow?
 func application(_ app: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey:Any]? = nil) -> Bool {
    let w = UIWindow(frame: UIScreen.main.bounds)
    w.rootViewController = Player(); window = w; w.makeKeyAndVisible()
    return true
 }
}
final class Player: UIViewController, WKURLSchemeHandler, WKScriptMessageHandler, UIDocumentPickerDelegate {
 let fm = FileManager.default
 lazy var base = fm.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
 var folder: URL { base.appendingPathComponent("Novara") }
 var web: WKWebView?
 var movie: AVPlayerViewController?
 let select = UIButton(type: .system)
 override var prefersStatusBarHidden: Bool { true }
 override func viewDidLoad(){
    super.viewDidLoad()
    view.backgroundColor = .black
    select.setTitle("PHENOM   /   Novara-iPhone.zip seç", for: .normal)
    select.setTitleColor(.white, for: .normal)
    select.addTarget(self, action: #selector(choose), for: .touchUpInside)
    select.frame = view.bounds
    select.autoresizingMask = [.flexibleWidth,.flexibleHeight]
    view.addSubview(select)
    let gesture = UILongPressGestureRecognizer(target:self,action:#selector(change(_:)))
    gesture.numberOfTouchesRequired = 3; view.addGestureRecognizer(gesture)
    try? fm.createDirectory(at: base, withIntermediateDirectories: true)
    if fm.fileExists(atPath: folder.path){ run() }
    else if let url = Bundle.main.url(forResource:"Novara-iPhone",withExtension:"zip"){ unpack(url) }
 }
 @objc func change(_ gesture:UILongPressGestureRecognizer){ if gesture.state == .began { choose() } }
 @objc func choose(){
    let picker = UIDocumentPickerViewController(forOpeningContentTypes:[.zip],asCopy:true)
    picker.delegate = self; present(picker,animated:true)
 }
 func documentPicker(_ controller: UIDocumentPickerViewController,didPickDocumentsAt urls:[URL]){ if let url = urls.first { unpack(url) } }
 func unpack(_ file:URL){
    web?.removeFromSuperview(); web = nil
    select.isEnabled = false; select.setTitle("NOVARA   /   Hazırlanıyor…", for:.normal)
    let root = folder, temp = base.appendingPathComponent(UUID().uuidString)
    DispatchQueue.global(qos:.userInitiated).async { [self] in
        do {
            try fm.createDirectory(at:temp,withIntermediateDirectories:true)
            try fm.unzipItem(at:file,to:temp)
            for key in ["Scenes/Home.fwscene","assets/actors/lenaNew.glb","Movies/intro.mp4","Audio/Drive.mp3"] {
                guard fm.fileExists(atPath:temp.appendingPathComponent(key).path) else { throw CocoaError(.fileReadCorruptFile) }
            }
            if fm.fileExists(atPath:root.path){ _ = try fm.replaceItemAt(root,withItemAt:temp) }
            else { try fm.moveItem(at:temp,to:root) }
            DispatchQueue.main.async { self.run() }
        } catch {
            try? fm.removeItem(at:temp)
            DispatchQueue.main.async { self.select.isEnabled = true; self.select.setTitle("Paket açılamadı • Yeniden seç",for:.normal) }
        }
    }
 }
 func run(){
    let config = WKWebViewConfiguration()
    config.setURLSchemeHandler(self,forURLScheme:"novara")
    config.allowsInlineMediaPlayback = true
    config.mediaTypesRequiringUserActionForPlayback = []
    config.userContentController.add(self,name:"novara")
    let v = WKWebView(frame:view.bounds,configuration:config)
    v.isOpaque = false; v.backgroundColor = .black; v.autoresizingMask = [.flexibleWidth,.flexibleHeight]
    v.scrollView.isScrollEnabled = false; v.scrollView.contentInsetAdjustmentBehavior = .never
    view.addSubview(v); web = v
    v.load(URLRequest(url:URL(string:"novara://game/index.html")!))
 }
 func webView(_ webView:WKWebView,start task:WKURLSchemeTask){
    guard let url = task.request.url, url.host == "game" else { task.didFailWithError(URLError(.badURL));return }
    let key = String(url.path.dropFirst())
    let bundled = ["index.html","later.html","style.css","main.js","prologue.js"].contains(key)
    let root = (bundled ? Bundle.main.bundleURL.appendingPathComponent("web") : folder).resolvingSymlinksInPath()
    let path = root.appendingPathComponent(key).standardizedFileURL.resolvingSymlinksInPath()
    guard path.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf:path,options:.mappedIfSafe) else {
        task.didFailWithError(URLError(.fileDoesNotExist));return
    }
    let ext = path.pathExtension.lowercased()
    let mime = ["js":"application/javascript","html":"text/html","css":"text/css","mp3":"audio/mpeg","ogg":"audio/ogg","json":"application/json","png":"image/png","jpg":"image/jpeg","glb":"model/gltf-binary","gltf":"model/gltf+json"][ext] ?? "application/octet-stream"
    task.didReceive(URLResponse(url:url,mimeType:mime,expectedContentLength:data.count,textEncodingName:bundled ? "utf-8":nil))
    task.didReceive(data);task.didFinish()
 }
 func webView(_ webView:WKWebView,stop task:WKURLSchemeTask){}
 func userContentController(_ controller:WKUserContentController,didReceive message:WKScriptMessage){
    guard message.body as? String == "intro",movie == nil else { return }
    let vc = AVPlayerViewController()
    let player = AVPlayer(url:folder.appendingPathComponent("Movies/intro.mp4"))
    vc.player = player; vc.modalPresentationStyle = .fullScreen;vc.showsPlaybackControls = false
    movie = vc
    for event in [AVPlayerItem.didPlayToEndTimeNotification,AVPlayerItem.failedToPlayToEndTimeNotification] {
        NotificationCenter.default.addObserver(self,selector:#selector(finish),name:event,object:player.currentItem)
    }
    present(vc,animated:false){ player.play() }
 }
 @objc func finish(){
    guard let vc = movie else {return}
    NotificationCenter.default.removeObserver(self)
    movie = nil; vc.dismiss(animated:false){ self.web?.evaluateJavaScript("window.afterIntro()") }
 }
}