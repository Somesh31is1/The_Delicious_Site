// Optional build-time refresh, never exposes a Data API key to the frontend.
import {writeFile,rename} from "node:fs/promises"
import {recipes} from "../src/recipes.js"
const key=process.env.YOUTUBE_API_KEY
if (!key) throw new Error("Set YOUTUBE_API_KEY in your shell before running npm run sync.")
const channelId='UCa3DW-NvjhyRZlSVvdhGuPg'
async function read(endpoint,query) {
  const response=await fetch('https://www.googleapis.com/youtube/v3/'+endpoint+'?'+new URLSearchParams(query),{headers:{'X-Goog-Api-Key':key}})
  if(!response.ok) throw new Error('YouTube '+endpoint+' failed ('+response.status+')')
  return response.json()
}
const {items:[{statistics,contentDetails}]}=await read("channels",{id:channelId,part:"statistics,contentDetails"})
const videos=[]
let pageToken=""
do {
 const page=await read("playlistItems",{part:"contentDetails",playlistId:contentDetails.relatedPlaylists.uploads,maxResults:50,pageToken})
 const ids=page.items.map(item=>item.contentDetails.videoId)
 if(ids.length){
  const {items}=await read("videos",{part:"snippet,statistics",id:ids.join(",")})
  for(const {id,snippet,statistics} of items) {
   if(snippet.channelId!==channelId)continue
   videos.push({id,title:snippet.title,date:snippet.publishedAt.slice(0,10),views:Number(statistics.viewCount??0),description:snippet.description})
  }
 }
 pageToken=page.nextPageToken
} while(pageToken)
if(!videos.length || new Set(videos.map(v=>v.id)).size!==videos.length)throw new Error('Empty or duplicate data. Existing snapshot unchanged.')
const result={subscribers:Number(statistics.subscriberCount),views:Number(statistics.viewCount),uploads:Number(statistics.videoCount),videos}
const path='src/channel.json'
await writeFile(path+'.new',JSON.stringify(result,null,2)+'\n')
await rename(path+'.new',path)
console.log('Indexed '+videos.length+' videos, '+videos.filter(v=>recipes[v.id]).length+' with written recipes.')
