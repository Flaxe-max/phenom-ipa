import UIKit
import WebKit
import AVKit
import ZIPFoundation
import UniformTypeIdentifiers

@main final class Delegate: UIResponder, UIApplicationDelegate {}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let w = UIWindow(windowScene: scene)
        w.rootViewController = Player()
        window = w
        w.makeKeyAndVisible()
    }
    func sceneDidDisconnect(_ scene: UIScene) {
        if let player = window?.rootViewController as? Player, player.isViewLoaded {
            player.close("Paket hazır")
        }
        window = nil
    }
}

enum Packages {
    struct Problem:LocalizedError {
        let message:String
        var errorDescription:String? { message }
    }
    static let fm=FileManager.default
    static let base=fm.urls(for:.applicationSupportDirectory,in:.userDomainMask)[0]
    static let root=base.appendingPathComponent("Novara")
    static let previous=base.appendingPathComponent("Previous")
    static func check(_ path:URL)throws {
        let files=["Scenes/Home.fwscene","Scenes/Avenue.fwscene","Scenes/Alley.fwscene","Legacy/manifest.json","assets/actors/lenaNew.glb","assets/actors/delga_present.glb","assets/props/bracelet_ivory.glb","assets/vehicles/sedan_hero.glb","assets/actors/ge_motions.glb","Movies/intro.mp4","Audio/Drive.mp3"] + ["Drive","Call","Nap","Arrival","Dinner","Escape","Alley"].map{"Cinematics/"+$0+".fwcinematic"}
        for name in files {
            let url=path.appendingPathComponent(name)
            guard let bytes=try? Data(contentsOf:url,options:.mappedIfSafe), !bytes.isEmpty else {throw Problem(message:"Dosya eksik • "+name)}
            if name.hasSuffix(".glb") {
                guard bytes.prefix(4)==Data("glTF".utf8) else {throw Problem(message:"Model bozuk • "+name)}
            } else if name.hasSuffix(".fwscene") || name.hasSuffix(".fwcinematic") || name.hasSuffix(".json") {
                guard (try? JSONSerialization.jsonObject(with:bytes)) != nil else {throw Problem(message:"Veri okunamadı • "+name)}
            }
        }
    }
    static func install(_ file:URL)throws {
        let temp=base.appendingPathComponent(UUID().uuidString)
        try fm.createDirectory(at:temp,withIntermediateDirectories:true)
        defer {try? fm.removeItem(at:temp)}
        let archive=try Archive(url:file,accessMode:.read)
        var total:UInt64=0
        for entry in archive {
            guard entry.type != .symlink,!entry.path.hasPrefix("/"),!entry.path.split(separator:"/").contains(".."),!entry.path.contains("\\"),entry.uncompressedSize<=2_000_000_000 else {throw Problem(message:"Geçersiz ZIP içeriği")}
            total+=UInt64(entry.uncompressedSize)
            if total>4_000_000_000 {throw Problem(message:"Paket 4 GB sınırını aşıyor")}
        }
        try fm.unzipItem(at:file,to:temp)
        let candidates=[temp]+(try fm.contentsOfDirectory(at:temp,includingPropertiesForKeys:nil))
        guard let folder=candidates.first(where:{fm.fileExists(atPath:$0.appendingPathComponent("Scenes/Home.fwscene").path)}) else {throw Problem(message:"Novara oyun paketi bulunamadı")}
        try check(folder)
        if fm.fileExists(atPath:previous.path){try fm.removeItem(at:previous)}
        if fm.fileExists(atPath:root.path){try fm.moveItem(at:root,to:previous)}
        do {try fm.moveItem(at:folder,to:root)} catch {
            try? fm.moveItem(at:previous,to:root);throw error
        }
    }
}
final class Player:UIViewController,WKScriptMessageHandler,WKNavigationDelegate,UIDocumentPickerDelegate {
    let status=UILabel(), play=UIButton(type:.system), select=UIButton(type:.system)
    let stack=UIStackView()
    var server:LocalGame?
    var web:WKWebView?
    var movie:AVPlayerViewController?
    var timer:Timer?
    var observer:NSKeyValueObservation?
    var phase=""
    override var prefersStatusBarHidden:Bool {true}
    override func viewDidLoad(){
        super.viewDidLoad()
        view.backgroundColor=UIColor(red:0.045,green:0.073,blue:0.075,alpha:1)
        stack.axis = .vertical;stack.alignment = .center;stack.spacing=14
        stack.translatesAutoresizingMaskIntoConstraints=false;view.addSubview(stack)
        NSLayoutConstraint.activate([stack.centerXAnchor.constraint(equalTo:view.centerXAnchor),stack.centerYAnchor.constraint(equalTo:view.centerYAnchor),stack.widthAnchor.constraint(equalTo:view.safeAreaLayoutGuide.widthAnchor,multiplier:0.84)])
        let logo=UILabel();logo.text="P H E N O M";logo.font = .systemFont(ofSize:34,weight:.black);logo.textColor = .white
        let sub=UILabel();sub.text="THE FALL OF NOVARA     /     iOS 2.3";sub.font = .monospacedSystemFont(ofSize:12,weight:.regular);sub.textColor = .lightGray
        status.numberOfLines=3;status.textAlignment = .center;status.textColor = .white;status.font = .systemFont(ofSize:15)
        play.configuration = .filled();play.tintColor=UIColor(red:0.24,green:0.37,blue:0.34,alpha:1)
        play.setTitle("Oyunu başlat",for:.normal);play.addTarget(self,action:#selector(run),for:.touchUpInside)
        select.setTitle("Dosyalar’dan ZIP seç",for:.normal);select.setTitleColor(.systemYellow,for:.normal);select.addTarget(self,action:#selector(choose),for:.touchUpInside)
        for item in [logo,sub,status,play,select] {stack.addArrangedSubview(item)}
        let press=UILongPressGestureRecognizer(target:self,action:#selector(home(_:)))
        press.numberOfTouchesRequired=3;view.addGestureRecognizer(press)
        if !installed {try? Packages.fm.moveItem(at:Packages.previous,to:Packages.root)}
        show(installed ? "Paket hazır • Oyun içinden dönmek için üç parmağınla basılı tut." : "Başlamak için Novara-iPhone.zip dosyasını seç.")
        if !installed,let url=Bundle.main.url(forResource:"Novara-iPhone",withExtension:"zip"){unpack(url)}
    }
    var installed:Bool {Packages.fm.fileExists(atPath:Packages.root.path)}
    func show(_ message:String,busy:Bool=false){
        status.text=message;stack.isHidden=false
        play.isHidden=busy || !installed;select.isHidden=busy
        view.bringSubviewToFront(stack)
    }
    @objc func home(_ gesture:UILongPressGestureRecognizer){if gesture.state == .began && web != nil {close("Paket hazır")}}
    @objc func choose(){
        let picker=UIDocumentPickerViewController(forOpeningContentTypes:[.zip],asCopy:true)
        picker.delegate=self;present(picker,animated:true)
    }
    func documentPicker(_ controller:UIDocumentPickerViewController,didPickDocumentsAt urls:[URL]){if let url=urls.first{unpack(url)}}
    func unpack(_ url:URL){
        show("Paket açılıyor ve doğrulanıyor…",busy:true)
        DispatchQueue.global(qos:.userInitiated).async {
            do {
                try Packages.install(url)
                DispatchQueue.main.async {self.show("Paket hazır • Üç parmakla başlatıcıya dönebilirsin.")}
            } catch {DispatchQueue.main.async {self.show("ZIP açılamadı • "+error.localizedDescription)}}
        }
    }
    func watch(_ text:String){
        phase=text;show(text,busy:true);timer?.invalidate()
        timer=Timer.scheduledTimer(withTimeInterval:90,repeats:false){[weak self] _ in
            DispatchQueue.main.async {self?.close("Zaman aşımı • "+(self?.phase ?? ""))}
        }
    }
    @objc func run(){
        watch("Oyun dosyaları kontrol ediliyor…")
        do {
            try Packages.check(Packages.root)
            let local=try LocalGame(folder:Packages.root);server=local
            local.start { [weak self,weak local] problem in
                guard let self,let local,self.server === local else {return}
                if let problem {self.close(problem);return}
                self.openGame()
            }
        } catch {close(error.localizedDescription)}
    }
    func openGame(){
        let config=WKWebViewConfiguration()
        config.allowsInlineMediaPlayback=true;config.mediaTypesRequiringUserActionForPlayback=[]
        config.userContentController.add(self,name:"novara")
        let v=WKWebView(frame:view.bounds,configuration:config)
        v.navigationDelegate=self;v.autoresizingMask=[.flexibleWidth,.flexibleHeight]
        v.scrollView.isScrollEnabled=false;v.scrollView.contentInsetAdjustmentBehavior = .never
        v.isOpaque=false;v.backgroundColor = .clear;v.alpha=0.01
        view.insertSubview(v,belowSubview:stack);web=v
        v.load(URLRequest(url:URL(string:"http://127.0.0.1:49736/index.html")!))
    }
    func close(_ message:String){
        timer?.invalidate();server?.stop();server=nil
        web?.navigationDelegate=nil;web?.configuration.userContentController.removeScriptMessageHandler(forName:"novara")
        web?.stopLoading();web?.removeFromSuperview();web=nil
        if movie != nil {finish()}
        show(message)
    }
    func webViewWebContentProcessDidTerminate(_ webView:WKWebView){close("iOS oyun işlemini kapattı. Diğer uygulamaları kapatıp yeniden dene.")}
    func webView(_ webView:WKWebView,didFail navigation:WKNavigation!,withError error:Error){close(error.localizedDescription)}
    func webView(_ webView:WKWebView,didFailProvisionalNavigation navigation:WKNavigation!,withError error:Error){close(error.localizedDescription)}
    func webView(_ webView:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping(WKNavigationActionPolicy)->Void){
        guard let u=action.request.url,u.host=="127.0.0.1",u.port==49736,["/index.html","/later.html"].contains(u.path) else {decisionHandler(.cancel);return}
        watch("Oyun açılıyor…");decisionHandler(.allow)
    }
    func userContentController(_ controller:WKUserContentController,didReceive message:WKScriptMessage){
        guard message.webView === web,message.frameInfo.isMainFrame,let text=message.body as? String else {return}
        if text.hasPrefix("STEP "){watch(String(text.dropFirst(5)));return}
        if text.hasPrefix("ERROR "){close(String(text.dropFirst(6).prefix(180)));return}
        if text=="READY"{timer?.invalidate();stack.isHidden=true;web?.alpha=1;try? Packages.fm.removeItem(at:Packages.previous);return}
        if text=="HOME"{close("Paket hazır");return}
        guard text=="intro",movie==nil else {return}
        let vc=AVPlayerViewController()
        let player=AVPlayer(url:Packages.root.appendingPathComponent("Movies/intro.mp4"))
        vc.player=player;vc.modalPresentationStyle = .fullScreen;vc.showsPlaybackControls=true;movie=vc
        for event in [AVPlayerItem.didPlayToEndTimeNotification,AVPlayerItem.failedToPlayToEndTimeNotification]{
            NotificationCenter.default.addObserver(self,selector:#selector(finish),name:event,object:player.currentItem)
        }
        present(vc,animated:false){
            self.observer=player.currentItem?.observe(\.status,options:[.new,.initial]){[weak self] item,_ in
                if item.status == .failed {DispatchQueue.main.async {self?.finish()}}
            }
            player.play()
        }
    }
    override func viewDidAppear(_ animated:Bool){
        super.viewDidAppear(animated)
        if movie != nil && presentedViewController == nil {finish()}
    }
    @objc func finish(){
        guard let vc=movie else {return}
        NotificationCenter.default.removeObserver(self);observer=nil;movie=nil;vc.player?.pause()
        let resume:()->Void = { [weak self] in self?.web?.evaluateJavaScript("window.afterIntro?.()") }
        if vc.presentingViewController == nil {resume()} else {vc.dismiss(animated:false,completion:resume)}
    }
}
