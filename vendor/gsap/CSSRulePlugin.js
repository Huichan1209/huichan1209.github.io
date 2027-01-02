/*!
 * CSSRulePlugin 3.15.1
 * https://gsap.com
 *
 * @license Copyright 2008-2026, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license
 * @author: Jack Doyle, jack@greensock.com
*/var s,d,x,f,g,h=function(){return typeof window<"u"},p=function(){return s||h()&&(s=window.gsap)&&s.registerPlugin&&s},a=function(){return d||(y(),g||console.warn("Please gsap.registerPlugin(CSSPlugin, CSSRulePlugin)")),d},y=function(e){s=e||p(),h()&&(x=window,f=document),s&&(g=s.plugins.css,g&&(d=1))},_={version:"3.15.1",name:"cssRule",init:function(e,r,n,t,l){if(!a()||typeof e.cssText>"u")return!1;var i=e._gsProxy=e._gsProxy||f.createElement("div");this.ss=e,this.style=i.style,i.style.cssText=e.cssText,g.prototype.init.call(this,i,r,n,t,l)},render:function(e,r){for(var n=r._pt,t=r.style,l=r.ss,i;n;)n.r(e,n.d),n=n._next;for(i=t.length;--i>-1;)l[t[i]]=t[t[i]]},getRule:function(e){a();var r=f.all?"rules":"cssRules",n=f.styleSheets,t=n.length,l=e.charAt(0)===":",i,c,u,w;for(e=(l?"":",")+e.split("::").join(":").toLowerCase()+",",l&&(w=[]);t--;){try{if(c=n[t][r],!c)continue;i=c.length}catch(S){console.warn(S);continue}for(;--i>-1;)if(u=c[i],u.selectorText&&(","+u.selectorText.split("::").join(":").toLowerCase()+",").indexOf(e)!==-1)if(l)w.push(u.style);else return u.style}return w},register:y};p()&&s.registerPlugin(_);export{_ as CSSRulePlugin,_ as default};
