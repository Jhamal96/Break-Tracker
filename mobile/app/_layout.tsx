import { NativeTabs } from 'expo-router/native-tabs'
import { Platform, useColorScheme } from 'react-native'

export default function Layout(){
  const dark = useColorScheme()==='dark'
  return <NativeTabs tintColor={Platform.OS==='web'?'#ffffff':dark?'#b8b4ff':'#4338ca'}>
    <NativeTabs.Trigger name="index">
      <NativeTabs.Trigger.Icon sf="timer" md="timer"/>
      <NativeTabs.Trigger.Label>MA / ZIP</NativeTabs.Trigger.Label>
    </NativeTabs.Trigger>
    <NativeTabs.Trigger name="kitt">
      <NativeTabs.Trigger.Icon sf="car.fill" md="directions_car"/>
      <NativeTabs.Trigger.Label>Kitt</NativeTabs.Trigger.Label>
    </NativeTabs.Trigger>
  </NativeTabs>
}
