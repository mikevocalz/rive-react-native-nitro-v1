require "json"
require_relative "nitro_v1_cocoapods"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

rive_runtime_version = ENV["RIVE_RUNTIME_IOS_VERSION"] || "6.31.0"
use_legacy_backend = %w[1 true].include?((ENV["USE_RIVE_LEGACY"] || "").downcase)

# iOS builds through Package.swift under SwiftPM and through this pod under
# CocoaPods (Expo). nitro_v1_cocoapods.rb mirrors the Package.swift targets.
Pod::Spec.new do |s|
  s.name         = "RNRive"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"]
  s.license      = package["license"]
  s.authors      = package["author"]
  s.source       = { :git => "https://github.com/mikevocalz/rive-react-native-nitro-v1.git", :tag => "#{s.version}" }

  s.ios.deployment_target = "16.0"
  s.osx.deployment_target = "13.0"
  s.tvos.deployment_target = "16.0"
  s.visionos.deployment_target = "1.0"

  # Package.swift: Swift from apple/shared plus apple/new (or apple/legacy),
  # and the RNRiveObjC target (apple/objc, public headers in apple/objc/include).
  NitroV1CocoaPods.configure(
    s,
    package_dir: __dir__,
    module_name: "RNRive",
    swift_sources: ["apple/shared", use_legacy_backend ? "apple/legacy" : "apple/new"],
    cxx_sources: ["apple/objc"],
    c_modules: { "RNRiveObjC" => "apple/objc/include" },
  )
  s.dependency "RiveRuntime", rive_runtime_version
end
