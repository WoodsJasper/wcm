import Foundation
import RealityKit

// Run once per car using the exterior frames from the corresponding WCM gallery.
@main
struct Capture {
 static func main() async throws {
  guard PhotogrammetrySession.isSupported else { print("Object Capture unavailable");return }
  let src=URL(fileURLWithPath:CommandLine.arguments[1],isDirectory:true)
  let target=URL(fileURLWithPath:CommandLine.arguments[2])
  var config=PhotogrammetrySession.Configuration()
  config.featureSensitivity = .high
  config.isObjectMaskingEnabled = !CommandLine.arguments.contains("--background")
  config.sampleOrdering = .unordered
  let session=try PhotogrammetrySession(input:src,configuration:config)
  let request=PhotogrammetrySession.Request.modelFile(url:target,detail:.reduced)
  try session.process(requests:[request])
  var progress = -1
  for try await output in session.outputs {
   switch output {
   case .requestProgress(_,let fraction):
    let p = Int(fraction*10)
    if p>progress {progress=p;print(p*10,"%");fflush(stdout)}
   case .requestComplete(_,let result):print("Completed", result)
   case .requestError(_,let error):print("Capture failed",error)
   case .processingComplete, .processingCancelled: return
   default: print(output)
   }
  }
 }
}
