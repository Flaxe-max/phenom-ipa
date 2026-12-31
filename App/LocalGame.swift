import Foundation
import Network

// Only the app's own code can run. The imported archive supplies data files.
final class LocalGame {
    private let queue = DispatchQueue(label: "novara.local")
    private let listener: NWListener
    private let dataRoot: URL
    private let codeRoot: URL
    private var sessions = [ObjectIdentifier:NWConnection]()
    init(folder: URL) throws {
        dataRoot = folder.resolvingSymlinksInPath()
        codeRoot = Bundle.main.bundleURL.appendingPathComponent("web")
        let options = NWParameters.tcp
        options.allowLocalEndpointReuse = true
        options.requiredLocalEndpoint = .hostPort(host: "127.0.0.1", port: 49736)
        listener = try NWListener(using: options)
    }
    func start(_ callback: @escaping (String?) -> Void) {
        listener.stateUpdateHandler = { state in
            switch state {
            case .ready: DispatchQueue.main.async { callback(nil) }
            case .failed(let e): DispatchQueue.main.async { callback(e.localizedDescription) }
            default: break
            }
        }
        listener.newConnectionHandler = { [weak self] c in
            guard let self else { c.cancel(); return }
            let id = ObjectIdentifier(c)
            self.sessions[id] = c
            c.stateUpdateHandler = { [weak self] state in
                switch state {
                case .cancelled, .failed(_): self?.sessions[id] = nil
                default: break
                }
            }
            c.start(queue:self.queue)
            self.queue.asyncAfter(deadline:.now()+45) { [weak c] in c?.cancel() }
            self.read(c, Data())
        }
        listener.start(queue:queue)
    }
    func stop() {
        listener.cancel()
        queue.async { [self] in sessions.values.forEach { $0.cancel() }; sessions.removeAll() }
    }
    private func read(_ c:NWConnection,_ input:Data) {
        c.receive(minimumIncompleteLength:1, maximumLength:16384) { [weak self] chunk,_,done,error in
            guard let self, let chunk, error == nil, input.count+chunk.count <= 32768 else { c.cancel();return }
            let data = input + chunk
            guard let header = String(data:data,encoding:.utf8), header.contains("\r\n\r\n") else {
                if done { c.cancel() } else { self.read(c,data) }
                return
            }
            self.respond(c,header)
        }
    }
    private func respond(_ c:NWConnection,_ request:String) {
        func send(_ header:String,_ body:Data = Data()) {
            c.send(content:Data((header+"\r\nConnection: close\r\n\r\n").utf8),completion:.contentProcessed { error in
                if error != nil || body.isEmpty { c.cancel(); return }
                c.send(content:body,completion:.contentProcessed { _ in c.cancel() })
            })
        }
        let lines=request.components(separatedBy:"\r\n")
        let fields=lines[0].split(separator:" ")
        let headers=lines.dropFirst().map{$0.lowercased()}
        guard fields.count==3, fields[0]=="GET" || fields[0]=="HEAD",
              headers.contains("host: 127.0.0.1:49736"),
              let path=URLComponents(string:String(fields[1]))?.path, path.hasPrefix("/"),
              !path.contains(".."), !path.contains("\0") else { c.cancel(); return }
        let key=String(path.dropFirst())
        let bundled=["index.html","later.html","main.js","prologue.js","style.css","pass.css"].contains(key)
        let root=bundled ? codeRoot : dataRoot
        let file=root.appendingPathComponent(key).standardizedFileURL.resolvingSymlinksInPath()
        let ext=file.pathExtension.lowercased()
        let types=["js":"text/javascript","css":"text/css","html":"text/html; charset=utf-8","jpg":"image/jpeg","jpeg":"image/jpeg","png":"image/png","webp":"image/webp","mp3":"audio/mpeg","ogg":"audio/ogg","wav":"audio/wav","mp4":"video/mp4","glb":"model/gltf-binary","gltf":"model/gltf+json","json":"application/json"]
        guard file.path.hasPrefix(root.resolvingSymlinksInPath().path+"/"),
              bundled || !["html","js","css"].contains(ext),
              let data=try? Data(contentsOf:file, options:.mappedIfSafe), !data.isEmpty else {
            send("HTTP/1.1 404 Not Found\r\nContent-Length: 0"); return
        }
        var status="200 OK", extra="", first=0, last=data.count-1
        if let line=headers.first(where:{$0.hasPrefix("range: bytes=")}) {
            let parts=line.dropFirst(13).split(separator:"-",omittingEmptySubsequences:false)
            if parts.count==2 {
                first=Int(parts[0]) ?? 0
                if parts[0].isEmpty { first=max(0,data.count-(Int(parts[1]) ?? 0)) }
                else if let end=Int(parts[1]) { last=min(last,end) }
                guard first>=0,first<=last else {send("HTTP/1.1 416 Range Not Satisfiable\r\nContent-Range: bytes */\(data.count)\r\nContent-Length: 0");return}
                status="206 Partial Content"
                extra="\r\nContent-Range: bytes \(first)-\(last)/\(data.count)"
            }
        }
        let mime=types[ext] ?? "application/octet-stream"
        let header="HTTP/1.1 \(status)\r\nContent-Type: \(mime)\r\nContent-Length: \(last-first+1)\(extra)\r\nAccept-Ranges: bytes\r\nCache-Control: no-store\r\nCross-Origin-Resource-Policy: same-origin\r\nX-Content-Type-Options: nosniff\r\nContent-Security-Policy: default-src 'self' blob: data:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'"
        send(header,fields[0]=="HEAD" ? Data() : data[first...last])
    }
}

