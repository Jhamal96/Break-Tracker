import pages from './generated'
export default function Tracker({page}:{page:number}){
  return <iframe title={page?'Kitt':'MA / ZIP'} srcDoc={pages[page].replaceAll('expo-preview','expo-preview-'+page)} style={{width:'100%',marginTop:70,flex:1,border:0}}/>
}
