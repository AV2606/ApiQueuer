export class ApiQueuer<T> {
  batchLimit: number;

  queuedTask: (() => Promise<void>)[] = [];
  runningTasks: (() => Promise<void>)[] = [];

  constructor(queueLimit: number) {
    this.batchLimit = queueLimit;
  }

  /**
   * wraps a function with promise and returns the promise and an invoker.
   * @param fn
   * @returns
   */
  private wrapDeferred<T>(fn: () => T|Promise<T>) {
    let resolve!: (value: T) => void;
    let reject!: (reason?: any) => void;

    const promise = new Promise<T>((res, rej) => {
      resolve = res;
      reject = rej;
    });

    const invoke = async () => {
      try {
        const result = await fn();
        resolve(result);
      } catch (e) {
        reject(e);
      }
    };

    return {
      promise, // returned to caller
      invoke, // called later
    };
  }

  async addTask(task: () => T|Promise<T>): Promise<T> {
    const { promise, invoke } = this.wrapDeferred(task);
    this.queuedTask.push(invoke);
    //tries to call when a task added.
    this.tryCall();
    return promise;
  }

  tryCall() {
    if(this.runningTasks.length<this.batchLimit&&this.queuedTask.length>0)
    {
        this.runningTasks.push(this.queuedTask[0]);
        const taskToRun=this.queuedTask[0]
        taskToRun().then(_=>{
          this.runningTasks=this.runningTasks.filter(el=>el!==taskToRun);
          //tries to call when a task ended, so tries to call each time the tasks changes
          this.tryCall()
        });
        this.queuedTask=this.queuedTask.filter((_,index)=>index!==0);
        this.tryCall();
    }
  }
}
