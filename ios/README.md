# Break Tracker native tab preview

On a Mac with Xcode 26, an iOS 26 simulator and XcodeGen installed, run `sh prepare.sh` in this folder and open BreakTracker.xcodeproj. Rerun the script after changing the web pages. Use the simulator scheme to build and run. This target is separate from the web deployment.

SwiftUI owns both tabs and their system material. Settings controls the content glass in both embedded trackers. The native bar follows iOS accessibility and appearance settings. This preview uses local storage, omits the Supabase client, and does not provide native background notifications, PiP or signing.

Test a running MA break while switching to Kitt and back. Check Add vehicle, cancel a removal, toggle glass and restart. Verify safe areas, dark appearance and Reduce Transparency on device before release.
