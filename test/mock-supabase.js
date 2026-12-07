(function(){
  var DB=window.__DB=window.__DB||{docs:[],profiles:[],invites:[]};
  var seed=window.__SEED||{};
  Object.keys(seed).forEach(function(c){seed[c].forEach(function(d){DB.docs.push({coll:c,id:d.id,data:JSON.parse(JSON.stringify(d.data))})})});
  DB.profiles.push({id:'u1',email:'admin@teste.com',name:'Admin',role:'profissional',prof_id:'pr1',active:true});
  var user={id:'u1',email:'admin@teste.com',user_metadata:{has_pw:true}},session={access_token:'t',user:user};
  function get(o,path){return path.split('->>').reduce(function(a,k){return a==null?a:a[k]},o)}
  function Q(t){this.t=t;this.f=[];this.op='select';this.pl=null;this.ord=null;this.rg=null;this.single=false}
  Q.prototype.select=function(){if(this.op==='select')this.op='select';return this};
  Q.prototype.eq=function(c,v){this.f.push([c,'eq',v]);return this};
  Q.prototype.in=function(c,v){this.f.push([c,'in',v]);return this};
  Q.prototype.filter=function(c,o,v){this.f.push([c,o,v]);return this};
  Q.prototype.order=function(c){this.ord=c;return this};
  Q.prototype.range=function(a,b){this.rg=[a,b];return this};
  Q.prototype.maybeSingle=function(){this.single=true;return this};
  Q.prototype.update=function(p){this.op='update';this.pl=p;return this};
  Q.prototype.insert=function(p){this.op='insert';this.pl=p;return this};
  Q.prototype.upsert=function(p){this.op='upsert';this.pl=p;return this};
  Q.prototype.delete=function(){this.op='delete';return this};
  Q.prototype.match=function(r){var ok=true;this.f.forEach(function(f){var v=this.t==='docs'&&f[0].indexOf('data->>')===0?get(r.data,f[0].slice(7)):r[f[0]];
    if(f[1]==='eq')ok=ok&&v===f[2];else if(f[1]==='in')ok=ok&&f[2].indexOf(v)>-1;else if(f[1]==='eq')ok=ok&&String(v)===String(f[2])},this);return ok};
  Q.prototype.then=function(res,rej){var self=this,rows=DB[this.t]=DB[this.t]||[],out;
    try{
      if(this.op==='select'){var r=rows.filter(function(x){return self.match(x)});if(this.ord)r.sort(function(a,b){return a[self.ord]<b[self.ord]?-1:1});if(this.rg)r=r.slice(this.rg[0],this.rg[1]+1);
        r=JSON.parse(JSON.stringify(r));out={data:this.single?(r[0]||null):r,error:null}}
      else if(this.op==='upsert'){var p=this.pl,k=this.t==='docs'?['coll','id']:['email'];var ex=rows.filter(function(x){return k.every(function(c){return x[c]===p[c]})})[0];
        if(ex)Object.assign(ex,JSON.parse(JSON.stringify(p)));else rows.push(JSON.parse(JSON.stringify(p)));out={data:null,error:null}}
      else if(this.op==='insert'){(Array.isArray(this.pl)?this.pl:[this.pl]).forEach(function(x){(DB[self.t]=DB[self.t]||[]).push(JSON.parse(JSON.stringify(x)))});out={data:null,error:null}}
      else if(this.op==='update'){rows.filter(function(x){return self.match(x)}).forEach(function(x){Object.assign(x,self.pl)});out={data:null,error:null}}
      else if(this.op==='delete'){DB[this.t]=rows.filter(function(x){return !self.match(x)});out={data:null,error:null}}
    }catch(e){out={data:null,error:{message:String(e)}}}
    return Promise.resolve(out).then(res,rej)};
  var listeners=[];
  window.supabase={createClient:function(url,key){return{
    supabaseKey:key,
    from:function(t){return new Q(t)},
    rpc:function(n,a){if(n==='doc_merge'){var ex=DB.docs.filter(function(x){return x.coll===a.p_coll&&x.id===a.p_id})[0];if(ex)Object.assign(ex.data,JSON.parse(JSON.stringify(a.p_patch)));else DB.docs.push({coll:a.p_coll,id:a.p_id,data:a.p_patch});return Promise.resolve({data:null,error:null})}
      return Promise.resolve({data:[],error:null})},
    channel:function(){var c={on:function(){return c},subscribe:function(){return c}};return c},
    removeChannel:function(){},
    auth:{getSession:function(){return Promise.resolve({data:{session:session}})},
      onAuthStateChange:function(cb){setTimeout(function(){cb('INITIAL_SESSION',session)},0);return{data:{subscription:{unsubscribe:function(){}}}}},
      signOut:function(){return Promise.resolve({})},signInWithPassword:function(){return Promise.resolve({data:{session:session},error:null})},
      updateUser:function(){return Promise.resolve({data:{},error:null})},resetPasswordForEmail:function(){return Promise.resolve({})},signInWithOtp:function(){return Promise.resolve({})}}}}};
})();
