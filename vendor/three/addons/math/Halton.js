function n(t,r){let o=1,l=0;for(;t>0;)o/=r,l+=o*(t%r),t=Math.floor(t/r);return l}function f(t,r,o){return Array.from({length:o},(l,u)=>[n(u+1,t),n(u+1,r)])}export{n as halton,f as haltonSequence};
