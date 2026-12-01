import React,{useEffect,useState} from 'react';
import {SafeAreaView,ScrollView,View,Text,Image,Pressable,Linking,RefreshControl,StyleSheet,StatusBar} from 'react-native';

const SITE='https://www.kragnaeslandsby.dk';
const C={paper:'#f8f7f2',cream:'#fffefa',green:'#244c43',ink:'#263e36',muted:'#67736a',line:'#dce0d6',sage:'#e9ede6'};
const DEFAULT={hero_line1:'Et lille sted.',hero_line2:'Et stort fællesskab.',hero_description:'For os, der bor her. For dig, der kommer forbi. Og for alle, der har et lille stykke Kragnæs i hjertet.',hero_image:'/img/IMG_9842.jpg',intro_body:'Kragnæs er et lille sted med plads til både nye idéer og gode traditioner.',association_intro:'Vi ønsker en levende landsby, hvor initiativer, frivillighed og godt naboskab får plads til at vokse.',association_body:'Kragnæs Havn Bådelaug er et fælles mødested for Kragnæs og omegn.'};
const tabs=['Hjem','Nyheder','Kalender','Foreningen'];
const safeImage=(src)=>typeof src==='string' && /^\/?img\/[a-zA-Z0-9._/-]+$/.test(src) && !src.includes('..')?SITE+'/'+src.replace(/^\//,''):null;
const open=(url)=>Linking.openURL(url);
const formatDate=(s)=>{const d=new Date(s);return Number.isNaN(d.getTime())?String(s||''):d.toLocaleDateString('da-DK',{day:'numeric',month:'long',year:'numeric'});};
const Label=({children})=><Text style={styles.label}>{children}</Text>;
const Title=({children})=><Text style={styles.heading}>{children}</Text>;
const Button=({title,onPress})=><Pressable accessibilityRole="button" onPress={onPress} style={styles.button}><Text style={styles.buttonText}>{title}   ↗</Text></Pressable>;
const Card=({children})=><View style={styles.card}>{children}</View>;
const Section=({children})=><View style={styles.section}>{children}</View>;

export default function App(){
 const [tab,setTab]=useState('Hjem');
 const [data,setData]=useState({tekster:DEFAULT,nyheder:[],arrangementer:[]});
 const [refreshing,setRefreshing]=useState(false);
 const [error,setError]=useState('');
 async function reload(){
  setRefreshing(true);
  try{
   const [texts,news,events]=await Promise.all(['tekster','nyheder','arrangementer'].map(async name=>{
    const response=await fetch(SITE+'/content/'+name+'.json',{headers:{'Cache-Control':'no-cache'}});
    if(!response.ok)throw Error('Kunne ikke hente data');
    return response.json();
   }));
   setData({tekster:{...DEFAULT,...texts},nyheder:Array.isArray(news)?news:[],arrangementer:Array.isArray(events)?events:[]});
   setError('');
  }catch(e){setError('Kunne ikke hente nyt indhold. Træk ned for at prøve igen.');}
  finally{setRefreshing(false);}
 }
 useEffect(()=>{reload();},[]);
 const texts=data.tekster;
 const news=data.nyheder.filter(x=>x?.published!==false&&x?.title).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 const upcoming=data.arrangementer.filter(x=>x?.published!==false&&x?.title&&x?.date&&Date.parse(x.date)>=Date.now()-86400000).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
 return <SafeAreaView style={styles.safe}>
  <StatusBar backgroundColor={C.paper} barStyle="dark-content"/>
  <View style={styles.header}><Text style={styles.logo}>kragnæs</Text><Text style={styles.headerTag}>LANDSBY · ÆRØ</Text></View>
  <ScrollView key={tab} style={styles.scroll} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload}/>}>
   {tab==='Hjem'&&<View style={styles.hero}>
    <Label>ET LILLE STED. ET STORT FÆLLESSKAB.</Label>
    <Text style={styles.heroTitle}>{texts.hero_line1+'\n'+texts.hero_line2}</Text>
    <Text style={styles.lead}>{texts.hero_description}</Text>
    {safeImage(texts.hero_image)&&<Image source={{uri:safeImage(texts.hero_image)}} style={styles.heroImage}/>}
    <Text style={styles.body}>{texts.intro_body}</Text>
    <Button title="Seneste nyheder" onPress={()=>setTab('Nyheder')}/>
    <View style={styles.homeLinks}><Pressable onPress={()=>setTab('Kalender')} style={styles.tile}><Text style={styles.tileTitle}>Det sker</Text><Text style={styles.body}>Kommende arrangementer ↗</Text></Pressable><Pressable onPress={()=>setTab('Foreningen')} style={styles.tile}><Text style={styles.tileTitle}>Vær med</Text><Text style={styles.body}>Foreningen ↗</Text></Pressable></View>
   </View>}
   {tab==='Nyheder'&&<Section><Label>NYT FRA LANDSBYEN</Label><Title>Nyheder</Title>{news.length?news.map((item,i)=><Card key={i}>
    {safeImage(item.image)&&<Image source={{uri:safeImage(item.image)}} style={styles.cardImage}/>}
    <Text style={styles.kicker}>{item.category||'Fra landsbyen'}{item.date?' · '+formatDate(item.date):''}</Text>
    <Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.body}>{item.summary||item.body||''}</Text>
    {item.body&&item.body!==item.summary?<Text style={styles.detail}>{item.body}</Text>:null}
   </Card>):<Text style={styles.body}>Der er endnu ingen nyheder.</Text>}</Section>}
   {tab==='Kalender'&&<Section><Label>DET SKER I KRAGNÆS</Label><Title>Arrangementer</Title>{upcoming.length?upcoming.map((item,i)=><Card key={i}>
    {safeImage(item.image)&&<Image source={{uri:safeImage(item.image)}} style={styles.cardImage}/>}
    <Text style={styles.kicker}>{formatDate(item.date)}</Text><Text style={styles.cardTitle}>{item.title}</Text>
    {item.location?<Text style={styles.body}>{item.location}</Text>:null}
    <Text style={styles.body}>{item.description||''}</Text>
   </Card>):<Card><Text style={styles.cardTitle}>Kalenderen tager snart form</Text><Text style={styles.body}>Der er endnu ingen kommende arrangementer. Har du noget, vi skal samles om?</Text><Button title="Send en idé" onPress={()=>open('mailto:madskyrsting@mac.com?subject=Arrangement%20til%20Kragn%C3%A6s')}/></Card>}</Section>}
   {tab==='Foreningen'&&<><Section><Label>FÆLLESSKABET</Label><Title>Et sted at høre til.</Title><Text style={styles.lead}>{texts.association_intro}</Text><Text style={styles.body}>{texts.association_body}</Text></Section>
    <Section><Card><Label>KRAGNÆS HAVN BÅDELAUG</Label><Text style={styles.cardTitle}>Bliv medlem</Text>
    <View style={styles.price}><Text style={styles.body}>Årligt medlemskab</Text><Text style={styles.amount}>100 kr.</Text></View>
    <View style={styles.price}><Text style={styles.body}>Med båd</Text><Text style={styles.amount}>300 kr.</Text></View>
    <Text style={styles.detail}>Medlemskab bekræftes ved indbetaling af kontingent. Skriv til os for betalingsoplysninger.</Text>
    <Button title="Bliv medlem" onPress={()=>open('mailto:madskyrsting@mac.com?subject=Medlemskab%20Kragn%C3%A6s%20Havn%20B%C3%A5delaug')}/></Card>
    <Button title="Åbn hjemmesiden" onPress={()=>open(SITE)}/></Section></>}
   {error?<Text style={styles.warning}>{error}</Text>:null}
   <View style={styles.footer}><Text style={styles.footerText}>KRAGNÆS LANDSBY · ÆRØ</Text></View>
  </ScrollView>
  <View style={styles.tabBar}>{tabs.map((name,i)=><Pressable key={name} accessibilityRole="tab" accessibilityState={{selected:tab===name}} onPress={()=>setTab(name)} style={[styles.tab,tab===name&&styles.tabSelected]}><Text style={[styles.tabIcon,tab===name&&styles.tabActive]}>{['⌂','☷','▦','♡'][i]}</Text><Text style={[styles.tabText,tab===name&&styles.tabActive]}>{name}</Text></Pressable>)}</View>
 </SafeAreaView>;
}

const styles=StyleSheet.create({
 safe:{flex:1,backgroundColor:C.paper},header:{paddingHorizontal:24,paddingVertical:14,flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderBottomWidth:1,borderColor:C.line},logo:{fontSize:29,fontWeight:'700',letterSpacing:-1.6,color:C.green},headerTag:{fontSize:9,color:C.muted,fontWeight:'700',letterSpacing:1.6},
 scroll:{flex:1},content:{paddingBottom:30},hero:{padding:24,paddingTop:32},heroTitle:{fontSize:47,lineHeight:52,fontFamily:'Georgia',letterSpacing:-2,color:C.ink,marginTop:16,marginBottom:20},
 label:{fontSize:10,letterSpacing:2,color:C.green,fontWeight:'800',marginBottom:14},lead:{fontSize:18,lineHeight:28,color:C.ink,marginBottom:16},body:{fontSize:15,lineHeight:25,color:C.muted,marginBottom:12},heading:{fontSize:43,lineHeight:49,fontFamily:'Georgia',color:C.ink,marginBottom:24},
 heroImage:{width:'100%',height:250,borderRadius:4,marginVertical:20,backgroundColor:C.sage},
 section:{paddingHorizontal:24,paddingTop:32,paddingBottom:16},card:{backgroundColor:C.cream,borderWidth:1,borderColor:C.line,padding:20,marginBottom:14,borderRadius:4},
 cardImage:{width:'100%',height:170,backgroundColor:C.sage,marginBottom:18},kicker:{fontSize:10,fontWeight:'700',letterSpacing:1,color:C.green,textTransform:'uppercase',marginBottom:8},
 cardTitle:{fontSize:26,fontFamily:'Georgia',color:C.ink,lineHeight:31,marginBottom:12},detail:{fontSize:14,lineHeight:23,color:C.ink,marginTop:8,marginBottom:14},
 button:{backgroundColor:C.green,alignSelf:'flex-start',paddingHorizontal:19,paddingVertical:13,marginTop:14,borderRadius:3},buttonText:{color:C.cream,fontWeight:'700',fontSize:14},
 homeLinks:{flexDirection:'row',gap:12,marginTop:22},tile:{flex:1,backgroundColor:C.sage,padding:16,minHeight:125},tileTitle:{fontSize:23,fontFamily:'Georgia',color:C.green,marginBottom:11},
 price:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderBottomWidth:1,borderColor:C.line,paddingVertical:12},amount:{fontSize:21,fontWeight:'700',color:C.green},
 warning:{marginHorizontal:24,padding:12,color:'#8b4e23',backgroundColor:'#f6e8d8',fontSize:13},
 footer:{padding:28,alignItems:'center',marginTop:20},footerText:{fontSize:10,letterSpacing:1,color:C.muted},
 tabBar:{flexDirection:'row',backgroundColor:C.cream,borderTopWidth:1,borderColor:C.line,paddingBottom:4},tab:{flex:1,alignItems:'center',paddingVertical:9},tabSelected:{backgroundColor:C.sage},tabIcon:{fontSize:23,color:C.muted},tabText:{fontSize:10,color:C.muted,marginTop:2,fontWeight:'600'},tabActive:{color:C.green}
});