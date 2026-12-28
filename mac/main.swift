// L'app Mac du boss de fin : une fenêtre plein écran + l'écoute directe du son du Mac (macOS 14.4 ou plus).
// Rien n'est enregistré : les échantillons vont dans la page, puis disparaissent.
import AppKit
import WebKit
import CoreAudio
import AVFoundation
import CoreMIDI

let QUALITE = CommandLine.arguments.contains("--mesure")

// ---------- Le son du Mac ----------
final class Oreille {
  private var tap = AudioObjectID(kAudioObjectUnknown), agrege = AudioObjectID(kAudioObjectUnknown)
  private var proc: AudioDeviceIOProcID?
  private let file = DispatchQueue(label: "boss.son", qos: .userInteractive)
  private(set) var hz = 48000.0
  var recoit: ((Data, Double) -> Void)?
  private var tampon = [Float]()

  struct Souci: Error { let quoi: String; let code: OSStatus }
  private func ok(_ c: OSStatus, _ quoi: String) throws { if c != noErr { throw Souci(quoi: quoi, code: c) } }

  private func lit<T>(_ o: AudioObjectID, _ s: AudioObjectPropertySelector, _ v: inout T) throws {
    var a = AudioObjectPropertyAddress(mSelector: s, mScope: kAudioObjectPropertyScopeGlobal, mElement: kAudioObjectPropertyElementMain)
    var n = UInt32(MemoryLayout<T>.size)
    try withUnsafeMutablePointer(to: &v) { p in try ok(AudioObjectGetPropertyData(o, &a, 0, nil, &n, p), "lecture") }
  }
  private func sortieUID() throws -> String {
    var d = AudioObjectID(0); try lit(AudioObjectID(kAudioObjectSystemObject), kAudioHardwarePropertyDefaultOutputDevice, &d)
    var u: CFString = "" as CFString; try lit(d, kAudioDevicePropertyDeviceUID, &u); return u as String
  }

  func ouvre() throws {
    ferme()
    let d = CATapDescription(stereoGlobalTapButExcludeProcesses: [])
    d.uuid = UUID(); d.isPrivate = true; d.muteBehavior = .unmuted; d.name = "Boss de fin"
    try ok(AudioHardwareCreateProcessTap(d, &tap), "écoute")
    var f = AudioStreamBasicDescription(); try lit(tap, kAudioTapPropertyFormat, &f)
    hz = f.mSampleRate > 0 ? f.mSampleRate : 48000
    let uid = try sortieUID()
    let desc: [String: Any] = [
      kAudioAggregateDeviceNameKey: "Boss de fin", kAudioAggregateDeviceUIDKey: UUID().uuidString,
      kAudioAggregateDeviceMainSubDeviceKey: uid, kAudioAggregateDeviceIsPrivateKey: true, kAudioAggregateDeviceIsStackedKey: false,
      kAudioAggregateDeviceTapAutoStartKey: true,
      kAudioAggregateDeviceSubDeviceListKey: [[kAudioSubDeviceUIDKey: uid]],
      kAudioAggregateDeviceTapListKey: [[kAudioSubTapDriftCompensationKey: true, kAudioSubTapUIDKey: d.uuid.uuidString]],
    ]
    try ok(AudioHardwareCreateAggregateDevice(desc as CFDictionary, &agrege), "périphérique")
    let canaux = max(1, Int(f.mChannelsPerFrame))
    try ok(AudioDeviceCreateIOProcIDWithBlock(&proc, agrege, file) { [weak self] _, entree, _, _, _ in
      guard let self else { return }
      let l = UnsafeMutableAudioBufferListPointer(UnsafeMutablePointer(mutating: entree))
      // le son du Mac est le dernier flux d'entrée : une interface audio peut en ajouter d'autres devant
      guard let b = l.last, let p = b.mData?.assumingMemoryBound(to: Float.self) else { return }
      let c = max(1, Int(b.mNumberChannels == 0 ? UInt32(canaux) : b.mNumberChannels)), n = Int(b.mDataByteSize) / 4 / c
      for i in 0..<n { var s: Float = 0; for k in 0..<c { s += p[i * c + k] }; self.tampon.append(s / Float(c)) }
      if self.tampon.count >= 1024 { let t = self.tampon; self.tampon.removeAll(keepingCapacity: true)
        self.recoit?(t.withUnsafeBytes { Data($0) }, self.hz) }
    }, "branchement")
    try ok(AudioDeviceStart(agrege, proc), "démarrage")
  }
  func ferme() {
    if agrege != kAudioObjectUnknown { if let p = proc { AudioDeviceStop(agrege, p); AudioDeviceDestroyIOProcID(agrege, p) }; AudioHardwareDestroyAggregateDevice(agrege) }
    if tap != kAudioObjectUnknown { AudioHardwareDestroyProcessTap(tap) }
    proc = nil; agrege = AudioObjectID(kAudioObjectUnknown); tap = agrege; file.async { self.tampon.removeAll() }
  }
}

// ---------- Les contrôleurs MIDI (WebKit ne sait pas les lire tout seul) ----------
final class Manettes {
  private var client = MIDIClientRef(), port = MIDIPortRef(), relies = Set<MIDIEndpointRef>()
  var recoit: ((UInt8, UInt8, UInt8) -> Void)?, compte: ((Int) -> Void)?
  func ouvre() {
    if client == 0 {
      MIDIClientCreateWithBlock("Boss de fin" as CFString, &client) { [weak self] n in
        if n.pointee.messageID == .msgSetupChanged { DispatchQueue.main.async { self?.relie() } } }
      MIDIInputPortCreateWithProtocol(client, "entrée" as CFString, ._1_0, &port) { [weak self] l, _ in
        for p in l.unsafeSequence() { for m in p.sequence() {
          let o = UInt8(m >> 16 & 0xFF), a = UInt8(m >> 8 & 0x7F), b = UInt8(m & 0x7F)
          if m >> 28 == 2 || (m >> 28 == 1 && [0xF8, 0xFA].contains(o)) { DispatchQueue.main.async { self?.recoit?(o, a, b) } }
        } } }
    }
    relie()
  }
  private func relie() {
    let s = Set((0..<MIDIGetNumberOfSources()).map { MIDIGetSource($0) })
    for x in s.subtracting(relies) { MIDIPortConnectSource(port, x, nil) }
    relies = s; compte?(s.count)
  }
}

// ---------- La fenêtre ----------
final class App: NSObject, NSApplicationDelegate, NSWindowDelegate, WKScriptMessageHandler, WKUIDelegate, WKNavigationDelegate {
  var fen: NSWindow!, vue: WKWebView!, oreille = Oreille(), ecoute = false, attente = 0
  var eveil: NSObjectProtocol?, manettes = Manettes(), regie: NSWindow?, vueRegie: WKWebView?

  func applicationDidFinishLaunching(_ n: Notification) {
    menus()
    let c = WKWebViewConfiguration()
    c.mediaTypesRequiringUserActionForPlayback = []
    c.userContentController.add(self, name: "boss")
    if QUALITE { c.preferences.setValue(true, forKey: "developerExtrasEnabled") }
    let e = NSScreen.screens.count > 1 ? NSScreen.screens.first { $0 != NSScreen.main } ?? NSScreen.main! : NSScreen.main!
    let r = e.visibleFrame.insetBy(dx: e.visibleFrame.width * 0.08, dy: e.visibleFrame.height * 0.08)
    fen = NSWindow(contentRect: r, styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView], backing: .buffered, defer: false)
    fen.title = "Boss de fin"; fen.titleVisibility = .hidden; fen.titlebarAppearsTransparent = true
    fen.backgroundColor = .black; fen.collectionBehavior = [.fullScreenPrimary]; fen.isReleasedWhenClosed = false; fen.delegate = self
    vue = WKWebView(frame: .zero, configuration: c); vue.uiDelegate = self; vue.navigationDelegate = self
    vue.underPageBackgroundColor = .black
    fen.contentView = vue; fen.setFrame(r, display: true); fen.makeKeyAndOrderFront(nil); fen.makeFirstResponder(vue)
    NSApp.activate(ignoringOtherApps: true)
    let web = Bundle.main.resourceURL!.appendingPathComponent("web")
    vue.loadFileURL(web.appendingPathComponent("ordi.html"), allowingReadAccessTo: web)
    manettes.recoit = { [weak self] o, a, b in self?.js("bossMidi(\(o),\(a),\(b))") }
    manettes.compte = { [weak self] n in self?.js("bossMidiEtat(\(n))") }
    // deux écrans : le spectacle part sur le projecteur, la régie reste sur le Mac
    if NSScreen.screens.count > 1 && !QUALITE { DispatchQueue.main.asyncAfter(deadline: .now() + 2) { self.ouvreRegie() } }
    eveil = ProcessInfo.processInfo.beginActivity(options: [.idleDisplaySleepDisabled, .userInitiated], reason: "Spectacle en cours")
    if !QUALITE { DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { self.fen.toggleFullScreen(nil) } }
    // on change de sortie (casque, enceinte, table) : on se rebranche tout seul
    var a = AudioObjectPropertyAddress(mSelector: kAudioHardwarePropertyDefaultOutputDevice, mScope: kAudioObjectPropertyScopeGlobal, mElement: kAudioObjectPropertyElementMain)
    AudioObjectAddPropertyListenerBlock(AudioObjectID(kAudioObjectSystemObject), &a, .main) { [weak self] _, _ in
      guard let self, self.ecoute else { return }
      DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { if self.ecoute { self.branche(annonce: false) } }
    }
  }

  func ouvreRegie() {
    if let r = regie { r.makeKeyAndOrderFront(nil); return }
    let c = WKWebViewConfiguration(); c.userContentController.add(self, name: "boss")
    let e = NSScreen.screens.first { $0 != fen.screen } ?? fen.screen ?? NSScreen.main!, z = e.visibleFrame
    let l = min(1100, z.width * 0.9), h = min(800, z.height * 0.92)
    let r = NSWindow(contentRect: NSRect(x: z.midX - l / 2, y: z.midY - h / 2, width: l, height: h), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
    r.title = "Régie du boss"; r.backgroundColor = .black; r.isReleasedWhenClosed = false; r.appearance = NSAppearance(named: .darkAqua)
    r.collectionBehavior = NSScreen.screens.count > 1 ? [] : [.fullScreenAuxiliary]
    let v = WKWebView(frame: .zero, configuration: c); v.underPageBackgroundColor = .black; r.contentView = v; r.delegate = self
    regie = r; vueRegie = v; r.setFrame(NSRect(x: z.midX - l / 2, y: z.midY - h / 2, width: l, height: h), display: true); r.makeKeyAndOrderFront(nil); r.makeFirstResponder(v)
    let web = Bundle.main.resourceURL!.appendingPathComponent("web")
    v.loadFileURL(web.appendingPathComponent("telecommande.html"), allowingReadAccessTo: web)
  }
  func windowWillClose(_ n: Notification) {
    if (n.object as? NSWindow) === regie { vueRegie?.configuration.userContentController.removeAllScriptMessageHandlers(); regie?.contentView = nil; regie = nil; vueRegie = nil }
    else { NSApp.terminate(nil) }
  }

  func js(_ s: String) { vue.evaluateJavaScript(s, completionHandler: nil) }
  func branche(annonce: Bool) {
    oreille.recoit = { [weak self] d, hz in
      let b = d.base64EncodedString()
      DispatchQueue.main.async { guard let s = self, s.ecoute, s.attente < 6 else { return }
        s.attente += 1; s.vue.evaluateJavaScript("sonMac.pcm('\(b)',\(Int(hz)))") { _, _ in s.attente -= 1 } }
    }
    do { try oreille.ouvre(); ecoute = true; if annonce { js("sonMac.pret()") } }
    catch let e as Oreille.Souci { ecoute = false; oreille.ferme(); js("sonMac.erreur('Le Mac refuse l’écoute (\(e.quoi), code \(e.code)). Autorise « Boss de fin » dans Réglages, Confidentialité, Enregistrement audio du système.')") }
    catch { ecoute = false }
  }
  func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
    switch (m.body as? [String: Any])?["a"] as? String {
    case "ecoute": branche(annonce: true)
    case "silence": ecoute = false; oreille.ferme()
    case "plein": fen.toggleFullScreen(nil)
    case "midi": manettes.ouvre()
    case "regie": ouvreRegie()
    case "relais":
      if let d = m.body as? [String: Any], let t = d["m"] as? String { ((d["vers"] as? String) == "regie" ? vueRegie : vue)?.evaluateJavaScript("window.bossRecoit&&bossRecoit(\(t))", completionHandler: nil) }
    case "note": if QUALITE { print((m.body as? [String: Any])?["t"] ?? ""); fflush(stdout) }
    default: break
    }
  }

  func webView(_ w: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping ([URL]?) -> Void) {
    let o = NSOpenPanel(); o.allowedContentTypes = [.audio, .movie, .image]; o.beginSheetModal(for: fen) { h($0 == .OK ? o.urls : nil) }
  }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    guard QUALITE, let i = CommandLine.arguments.firstIndex(of: "--mesure"), CommandLine.arguments.count > i + 1,
          let s = try? String(contentsOfFile: CommandLine.arguments[i + 1], encoding: .utf8) else { return }
    js(s)
  }
  func webViewWebContentProcessDidTerminate(_ w: WKWebView) { w.reload() }
  func applicationShouldTerminateAfterLastWindowClosed(_ a: NSApplication) -> Bool { true }
  func applicationWillTerminate(_ n: Notification) { oreille.ferme() }

  @objc func montreRegie() { ouvreRegie() }
  func menus() {
    let m = NSMenu(), a = NSMenuItem(), sa = NSMenu(); a.submenu = sa; m.addItem(a)
    sa.addItem(withTitle: "Masquer", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
    sa.addItem(withTitle: "Quitter Boss de fin", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
    let e = NSMenuItem(), se = NSMenu(title: "Édition"); e.submenu = se; m.addItem(e)
    se.addItem(withTitle: "Copier", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
    se.addItem(withTitle: "Coller", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
    se.addItem(withTitle: "Tout sélectionner", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
    let f = NSMenuItem(), sf = NSMenu(title: "Fenêtre"); f.submenu = sf; m.addItem(f)
    let p = sf.addItem(withTitle: "Plein écran", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f"); p.keyEquivalentModifierMask = [.command, .control]
    sf.addItem(withTitle: "Régie à part", action: #selector(montreRegie), keyEquivalent: "r").target = self
    sf.addItem(withTitle: "Fermer", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
    NSApp.mainMenu = m
  }
}

let app = NSApplication.shared, chef = App()
app.setActivationPolicy(.regular); app.delegate = chef; app.run()
