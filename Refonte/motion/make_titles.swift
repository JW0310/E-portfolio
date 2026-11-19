// Original typographic overlays, rendered locally with AppKit. No external assets.
import AppKit
import Foundation
let root = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
let labels = ["ACCUEIL", "PROFIL", "PASSIONS", "VALEUR", "COMPÉTENCES", "PARCOURS", "PROJETS", "CONTACT"]
let variants = ["atlas": ["Relier.", "Comprendre.", "Explorer.", "Éclairer.", "Construire.", "Avancer.", "Démontrer.", "Échanger."], "passage": ["L’essentiel.", "Le regard.", "L’élan.", "L’usage.", "La méthode.", "Le chemin.", "Les preuves.", "La suite."]]
let details = ["Justin Walme · Business Intelligence & systèmes d’information", "Un profil à la croisée de la donnée et du métier", "Tennis, voyages et sens du détail", "Rendre l’information utile", "Préparer · structurer · visualiser · expliquer", "Des formations et des expériences qui se relient", "NBA · SNCF · insertion professionnelle", "Un projet ou une opportunité : échangeons"]
func text(_ s: String, _ x: CGFloat, _ y: CGFloat, _ size: CGFloat, _ color: NSColor, _ weight: NSFont.Weight = .regular) {
    (s as NSString).draw(at: NSPoint(x:x,y:y), withAttributes: [.font:NSFont.systemFont(ofSize:size,weight:weight), .foregroundColor:color])
}
for (direction, titles) in variants {
    let dir=root.appendingPathComponent(direction+"/work/titles",isDirectory:true)
    try FileManager.default.createDirectory(at:dir,withIntermediateDirectories:true)
    for i in 0..<8 {
        let bitmap=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:1280,pixelsHigh:720,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
        NSGraphicsContext.saveGraphicsState(); NSGraphicsContext.current=NSGraphicsContext(bitmapImageRep:bitmap)
        NSColor.clear.setFill(); NSRect(x:0,y:0,width:1280,height:720).fill()
        let gradient=NSGradient(colorsAndLocations:(NSColor(calibratedRed:0.035,green:0.07,blue:0.075,alpha:0.82),0),(NSColor(calibratedRed:0.035,green:0.07,blue:0.075,alpha:0.60),0.52),(NSColor.clear,1))!
        gradient.draw(in:NSRect(x:0,y:0,width:1280,height:240),angle:90)
        let white=NSColor(calibratedWhite:0.97,alpha:1), copper=NSColor(calibratedRed:0.87,green:0.72,blue:0.56,alpha:1)
        text(String(format:"%02d",i+1)+" / "+labels[i],64,169,13,copper,.medium)
        text(titles[i],60,91,60,white,.medium)
        text(details[i],64,57,16,white)
        let headerColor = direction=="atlas" ? NSColor(calibratedRed:0.07,green:0.18,blue:0.17,alpha:1) : NSColor(calibratedWhite:0.98,alpha:0.92)
        if direction=="passage" {
            NSColor(calibratedRed:0.035,green:0.07,blue:0.075,alpha:0.58).setFill()
            NSRect(x:54,y:658,width:160,height:30).fill()
            NSRect(x:1080,y:658,width:125,height:30).fill()
        }
        text(direction=="atlas" ? "05 — ATLAS DES SYSTÈMES" : "10 — LE PASSAGE",64,666,12,headerColor,.medium)
        text("JUSTIN WALME",1090,666,12,headerColor,.medium)
        for j in 0..<8 {
            (j==i ? copper : NSColor(calibratedWhite:0.95,alpha:0.27)).setFill()
            NSRect(x:64+j*144,y:28,width:133,height:2).fill()
        }
        NSGraphicsContext.restoreGraphicsState()
        let data=bitmap.representation(using:.png,properties:[:])!
        try data.write(to:dir.appendingPathComponent(String(format:"title_%02d.png",i)))
    }
}
print("16 title overlays rendered")
