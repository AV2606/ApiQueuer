import React from "react";

export type resolveable<T> = {
  value: T;
  resolve:()=>any;
};

type Props<T> = {
    list:resolveable<T>[];
    limit?:number;
    onResolve:(item:resolveable<T>)=>void
};

const ResolveableListView = <T,>(props: Props<T>) => {
  return <div style={{gap:'10px', display:'flex',flexDirection:'column', minWidth:'105px'}}>
    {props.list.map(el=>{
        return <div key={JSON.stringify(el)}>
            {JSON.stringify(el.value)}
            <button onClick={()=>{
                props.onResolve(el)
            }}>Resolve</button>
        </div>
    }).filter((_,index)=>props.limit===undefined||index<props.limit||props.limit<0)}
  </div>;
};

export default ResolveableListView;
