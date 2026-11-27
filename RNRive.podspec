require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

# React Native CLI still requires a podspec to discover iOS dependencies.
# Native sources and the RiveRuntime dependency build through Package.swift
# (Nitro V1 is SwiftPM-only).
Pod::Spec.new do |s|
  s.name         = "RNRive"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"]
  s.license      = package["license"]
  s.authors      = package["author"]
  s.source       = { :git => "https://github.com/mikevocalz/rive-react-native-nitro-v1.git", :tag => "v#{s.version}" }
  s.ios.deployment_target = "16.0"
  s.osx.deployment_target = "13.0"
  s.tvos.deployment_target = "16.0"
  s.visionos.deployment_target = "1.0"
end
