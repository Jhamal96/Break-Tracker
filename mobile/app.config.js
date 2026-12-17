require('./bundle.cjs')()
module.exports = {
  name:'Break Tracker Dev', slug:'ajd-break-tracker', version:'0.1.0',
  scheme:'ajdbreakdev', icon:'./icon.png', userInterfaceStyle:'automatic',
  ios:{bundleIdentifier:'org.ajdapp.breaktracker.dev',supportsTablet:true},
  android:{package:'org.ajdapp.breaktracker.dev'},
  plugins:['expo-router','expo-notifications']
}
