const API_KEY=process.env.GOOGLE_PLACES_API_KEY;
const PLACE_ID=process.env.GOOGLE_PLACE_ID;
export default async function handler(req,res){
 if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"Method not allowed"});}
 if(!API_KEY||!PLACE_ID){res.setHeader("Cache-Control","public, s-maxage=60");return res.status(200).json({configured:false,reviews:[],message:"Google Places credentials are not configured."});}
 try{
  const response=await fetch("https://places.googleapis.com/v1/places/"+encodeURIComponent(PLACE_ID),{
   headers:{"X-Goog-Api-Key":API_KEY,"X-Goog-FieldMask":"displayName,rating,userRatingCount,reviews,googleMapsUri"}
  });
  if(!response.ok){const detail=(await response.text()).slice(0,400);console.error("[google-reviews] Places API error:",response.status,detail);throw new Error("Google Places could not return reviews.");}
  const place=await response.json();
  const reviews=(Array.isArray(place.reviews)?place.reviews:[]).map(review=>({
   rating:Number(review.rating)||0,
   text:review.text?.text||"",
   authorName:review.authorAttribution?.displayName||"Google user",
   authorUrl:review.authorAttribution?.uri||"",
   reviewUrl:review.googleMapsUri||place.googleMapsUri||"",
   publishTime:review.publishTime||""
  })).filter(review=>review.rating>=1&&review.rating<=5);
  res.setHeader("Cache-Control","public, s-maxage=900, stale-while-revalidate=3600");
  return res.status(200).json({
   configured:true,
   businessName:place.displayName?.text||"Pizzy De Masseur",
   rating:typeof place.rating==="number"?place.rating:null,
   userRatingCount:typeof place.userRatingCount==="number"?place.userRatingCount:0,
   googleMapsUri:place.googleMapsUri||"https://www.google.com/maps",
   reviews
  });
 }catch(error){
  return res.status(502).json({configured:true,reviews:[],message:"Google reviews are temporarily unavailable."});
 }
}