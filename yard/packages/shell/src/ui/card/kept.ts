/** Answers kept by what they were worked out from; past `most` of them the oldest goes. */
export class Kept<T> {
  private readonly all = new Map<string, T>();
  private readonly most: number;
  constructor(most: number) {
    this.most = most;
  }

  get(key: string): T | undefined {
    return this.all.get(key);
  }

  set(key: string, value: T): void {
    if (this.all.size >= this.most && !this.all.has(key)) this.all.delete(this.all.keys().next().value!);
    this.all.set(key, value);
  }

  /** The answer kept, or the one worked out now. */
  of(key: string, work: () => T): T {
    if (this.all.has(key)) return this.all.get(key)!;
    const value = work();
    this.set(key, value);
    return value;
  }
}
