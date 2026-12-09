
/**
 * Vercel serverless booking enquiry endpoint.
 * Sends an enquiry only when RESEND_API_KEY, LOIMOS_BOOKING_EMAIL and
 * LOIMOS_FROM_EMAIL are configured on the Vercel project.
 * Does not promise availability or persist sensitive customer information.
 */
const KNOWN=new Set(['bastu','upplevelsepaket','naturcamping','hela-loimos']);
const TYPES={bastu:'Bastu',upplevelsepaket:'Upplevelsepaket',naturcamping:'Naturcamping','hela-loimos':'Hela Loimos'};
const clean=(value,max=500)=>typeof value==='string'?value.trim().slice(0,max):'';
const validDate=value=>/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value+'T12:00:00'));
const isoToday=()=>new Date().toLocaleDateString('sv-SE',{year:'numeric',month:'2-digit',day:'2-digit'});
const err=(res,status,message)=>res.status(status).json({error:message});
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  if(req.method!=='POST'){res.setHeader('Allow','POST');return err(res,405,'Endast POST är tillåtet.')}
  const origin=req.headers.origin;
  const host=req.headers.host;
  if(origin){let u;try{u=new URL(origin)}catch{return err(res,403,'Otillåtet ursprung.')}if(u.host!==host)return err(res,403,'Otillåtet ursprung.')}
  const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body||{});
  if(raw.length>15000)return err(res,413,'Förfrågan är för stor.');
  let body;try{body=typeof req.body==='string'?JSON.parse(req.body):req.body||{}}catch{return err(res,400,'Ogiltig JSON.')}
  const type=clean(body.type,60),option=clean(body.option,80),arrival=clean(body.arrival,20),departure=clean(body.departure,20),
    time=clean(body.time,60),people=Number(body.people),occasion=clean(body.occasion,150),notes=clean(body.notes,2000),
    name=clean(body.contact?.name,120),email=clean(body.contact?.email,180),phone=clean(body.contact?.phone,50);
  if(!KNOWN.has(type))return err(res,400,'Okänd bokningstyp.');
  if(!validDate(arrival)||arrival<isoToday())return err(res,400,'Välj ett giltigt framtida datum.');
  if(type==='naturcamping'&&(!validDate(departure)||departure<=arrival))return err(res,400,'Avresan måste vara efter ankomsten.');
  const max=type==='hela-loimos'?1000:type==='bastu'&&option==='privat'?10:20;
  if(!Number.isInteger(people)||people<1||people>max)return err(res,400,'Ange giltigt antal personer.');
  if(type==='bastu'&&(!['gemensam','privat'].includes(option)||!time))return err(res,400,'Välj bastualternativ och tid.');
  if(type==='upplevelsepaket'&&!['reset','romantic'].includes(option))return err(res,400,'Välj paket.');
  if(option==='romantic'&&people!==2)return err(res,400,'Romantisk getaway gäller två personer.');
  if(type==='hela-loimos'&&(!occasion||!notes))return err(res,400,'Fyll i arrangemang och önskemål.');
  if(name.length<2||!/^\S+@\S+\.\S+$/.test(email))return err(res,400,'Namn och giltig e-postadress krävs.');
  if(!process.env.RESEND_API_KEY||!process.env.LOIMOS_BOOKING_EMAIL||!process.env.LOIMOS_FROM_EMAIL){
    return err(res,503,'Bokningsmottagningen är inte aktiverad ännu. Ingen förfrågan har skickats.');
  }
  const ref='LO-'+new Date().getFullYear()+'-'+crypto.randomUUID().slice(0,8).toUpperCase();
  const lines=[
    'Ny bokningsförfrågan ('+ref+')', 'Typ: '+TYPES[type], 'Val: '+option,
    'Ankomst/datum: '+arrival,'Avresa: '+(departure||'–'),'Önskad tid: '+(time||'–'),
    'Personer: '+people,'Arrangemang: '+(occasion||'–'),
    'Namn: '+name,'E-post: '+email,'Telefon: '+(phone||'–'),
    'Önskemål: '+(notes||'–'),
    '', 'OBS: Detta är en förfrågan, ingen bekräftad reservation.'
  ];
  try{
    const response=await fetch('https://api.resend.com/emails',{
      method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({
        from:process.env.LOIMOS_FROM_EMAIL,
        to:[process.env.LOIMOS_BOOKING_EMAIL],
        reply_to:email,
        subject:'Loimos – bokningsförfrågan '+ref,
        text:lines.join('\n')
      })
    });
    if(!response.ok)return err(res,502,'Det gick inte att leverera förfrågan. Försök igen senare.');
    return res.status(202).json({reference:ref,status:'request_received'});
  }catch{return err(res,502,'Det gick inte att nå e-posttjänsten. Ingen bokning har bekräftats.')}
}
