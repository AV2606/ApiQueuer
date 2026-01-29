import { useMemo, useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import "./App.css";
import ResolveableListView, {
  type resolveable,
} from "./components/ResolveableListView";
import { ApiQueuer } from "./features/ApiQueuer";

function App() {
  
  const [limit,setLimit]=useState(10);
  const [calls, setCalls] = useState<resolveable<number>[]>([]);
  const [input, setInput] = useState(0);
  const [returnedValues,setReturnedValues]=useState<string[]>([]);

  const apiQueuer: ApiQueuer<number> = useMemo(() => {
    return new ApiQueuer<number>(limit);
  }, [limit]);

  const addCall = async (val: number) => {
    let resolve!: (value: number) => void;
    let reject!: (reason?: any) => void;

    const promise = new Promise<number>((res, rej) => {
      resolve = res;
      reject = rej;
    });

    const r:resolveable<number>={
      resolve:()=>{
        resolve(val)
      },
      value:val
    }
    setCalls(prev=>[...prev,r]);

    setInput(prev=>prev+1);

    const promisedValue= await apiQueuer.addTask(async ()=>{
      const r= await promise.then(el=>el)
      return r;
    })

    console.log({promisedValue})
    setCalls(prev=>[...prev.filter(el=>el.value!==val)])
    setReturnedValues(prev=>[...prev,promisedValue+""]);
  };

  console.log(apiQueuer);

  return (
    <>
    <div style={{display:'flex', gap:'20px'}}>
      
      <ResolveableListView list={calls} limit={limit} onResolve={(item) => {
        item.resolve();
      }} />
      <br />
      <div>
        Set Limit:
        <br />
        <br />
        <input type='number' value={limit} onChange={(e) => setLimit(parseInt(e.target.value))} />
        <hr />
        Add Call:
        <br />
        <br />
        <input
          type="number"
          value={input}
          onChange={(e) => setInput(parseInt(e.target.value))}
        />
        <br />
        <br />
        <button onClick={() => addCall(input)}>Add</button>
      </div>
      <div>
        {returnedValues.map(el=><>
        {el}
        <br />
        <hr />
        </>)}
      </div>
      </div>
    </>
  );
}

export default App;
